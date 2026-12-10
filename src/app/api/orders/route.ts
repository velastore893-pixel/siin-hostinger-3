
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/db";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { db } from "@/db";
import { orders } from "@/db/schema";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Row = RowDataPacket & Record<string, any>;

export async function POST(request: NextRequest) {
  let connection: Awaited<ReturnType<typeof pool.getConnection>> | undefined;

  try {
    const body = await request.json();

    const customerName = String(body.customerName || "").trim();
    const customerPhone = String(body.customerPhone || "").trim();
    const shippingAddress = String(body.shippingAddress || "").trim();
    const city = String(body.city || "").trim();

    if (customerName.length < 2) {
      return NextResponse.json(
        { success: false, error: "يرجى إدخال الاسم الكامل" },
        { status: 400 }
      );
    }

    if (!/^[0-9+\-\s()]{8,20}$/.test(customerPhone)) {
      return NextResponse.json(
        { success: false, error: "يرجى إدخال رقم هاتف صحيح" },
        { status: 400 }
      );
    }

    if (shippingAddress.length < 5 || !city) {
      return NextResponse.json(
        { success: false, error: "يرجى إدخال العنوان والمدينة" },
        { status: 400 }
      );
    }

    const offerId = body.offerId == null ? null : Number(body.offerId);
    const offerQty = Math.max(1, Number(body.offerQuantity) || 1);

    const items = (Array.isArray(body.items) ? body.items : [])
      .map((x: any) => ({
        productId: Number(x.productId),
        quantity: Math.max(1, Number(x.quantity) || 1),
        size: x.size ? String(x.size) : undefined,
        color: x.color ? String(x.color) : undefined,
      }))
      .filter((x: any) => Number.isInteger(x.productId) && x.productId > 0);

    if (!items.length && offerId == null) {
      return NextResponse.json(
        { success: false, error: "الطلب لا يحتوي على منتجات" },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    let subtotal = 0;

    const lineItems: Array<{
      productId: number;
      name: string;
      price: number;
      quantity: number;
      size?: string;
      color?: string;
    }> = [];

    if (offerId != null) {
      const [rows] = await connection.query<Row[]>(
        `SELECT po.id offer_id, po.price offer_price,
        p.id product_id, p.name product_name,
        p.stock stock_quantity
        FROM product_offers po
        JOIN products p ON p.id=po.product_id
        WHERE po.id=? AND po.is_active=1 AND p.is_active=1
        FOR UPDATE`,
        [offerId]
      );

      const offer = rows[0];

      if (!offer) throw new Error("العرض غير متوفر");

      const stock = Number(offer.stock_quantity);

      if (stock < offerQty) {
        throw new Error(
          `الكمية المطلوبة غير متوفرة في المخزون (المتوفر: ${stock})`
        );
      }

      const price = Number(offer.offer_price);

      subtotal = Math.round(price * offerQty * 100) / 100;

      lineItems.push({
        productId: Number(offer.product_id),
        name: String(offer.product_name),
        price,
        quantity: offerQty,
      });

      await connection.execute(
        `UPDATE products SET stock=stock-? WHERE id=?`,
        [offerQty, offer.product_id]
      );
    } else {
      for (const item of items) {
        const [rows] = await connection.query<Row[]>(
          `SELECT id,name,price,stock,
          COALESCE(quantity_discount,0) quantity_discount
          FROM products
          WHERE id=? AND is_active=1
          FOR UPDATE`,
          [item.productId]
        );

        const product = rows[0];

        if (!product) {
          throw new Error("أحد المنتجات غير متوفر حالياً");
        }

        const stock = Number(product.stock);

        if (stock < item.quantity) {
          throw new Error(
            `الكمية المطلوبة من "${product.name}" غير متوفرة (المتوفر: ${stock})`
          );
        }

        const price = Number(product.price);

        const itemDiscount =
          Math.max(0, Number(product.quantity_discount) || 0) *
          Math.max(0, item.quantity - 1);

        subtotal += Math.max(
          0,
          Math.round(
            (price * item.quantity - itemDiscount) * 100
          ) / 100
        );

        lineItems.push({
          productId: item.productId,
          name: String(product.name),
          price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        });

        await connection.execute(
          `UPDATE products SET stock=stock-? WHERE id=?`,
          [item.quantity, item.productId]
        );
      }
    }

    const [settings] = await connection.query<Row[]>(
      `SELECT
      COALESCE(MAX(CASE WHEN \`key\`='default_shipping_cost' THEN value END),'0') base,
      COALESCE(MAX(CASE WHEN \`key\`='free_shipping_threshold' THEN value END),'0') threshold,
      COALESCE(MAX(CASE WHEN \`key\`='free_shipping_enabled' THEN value END),'true') free_enabled
      FROM store_settings`
    );

    const shipping = settings[0] || {};

    const shippingCost =
      String(shipping.free_enabled ?? "true") !== "true" ||
      subtotal < Number(shipping.threshold || 0)
        ? Number(shipping.base || 0)
        : 0;

    let discount = 0;
    let couponCode: string | null = null;

    const rawCoupon = body.couponCode
      ? String(body.couponCode).trim().toUpperCase()
      : "";

    if (rawCoupon) {
      const [coupons] = await connection.query<Row[]>(
        `SELECT id,type,value
        FROM coupons
        WHERE UPPER(code)=?
        AND is_active=1
        AND (start_date IS NULL OR start_date<=NOW())
        AND (end_date IS NULL OR end_date>=NOW())
        AND (max_uses IS NULL OR used_count<max_uses)
        AND (min_order_amount IS NULL OR min_order_amount<=?)
        FOR UPDATE`,
        [rawCoupon, subtotal]
      );

      const coupon = coupons[0];

      if (coupon) {
        discount =
          String(coupon.type) === "percentage"
            ? Math.round(
                (subtotal * Number(coupon.value)) / 100 * 100
              ) / 100
            : Math.min(Number(coupon.value), subtotal);

        couponCode = rawCoupon;

        await connection.execute(
          `UPDATE coupons SET used_count=used_count+1 WHERE id=?`,
          [coupon.id]
        );
      }
    }

    const total = Math.max(
      0,
      Math.round((subtotal + shippingCost - discount) * 100) / 100
    );

    const [customers] = await connection.query<Row[]>(
      `SELECT id FROM customers WHERE phone=? LIMIT 1 FOR UPDATE`,
      [customerPhone]
    );

    let customerId: number;

    if (customers[0]) {
      customerId = Number(customers[0].id);

      await connection.execute(
        `UPDATE customers
        SET total_orders=total_orders+1,
        total_spent=total_spent+?,
        last_order_at=NOW(),
        name=?,address=?,city=?
        WHERE id=?`,
        [total, customerName, shippingAddress, city, customerId]
      );
    } else {
      const [insertCustomer] =
        await connection.execute<ResultSetHeader>(
          `INSERT INTO customers
          (name,phone,address,city,total_orders,total_spent,last_order_at)
          VALUES (?,?,?,?,1,?,NOW())`,
          [customerName, customerPhone, shippingAddress, city, total]
        );

      customerId = Number(insertCustomer.insertId);
    }

    const orderNumber =
      `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 6)
        .toUpperCase()}`;

    const [insertOrder] =
      await connection.execute<ResultSetHeader>(
        `INSERT INTO orders
        (order_number,customer_id,customer_name,customer_phone,
        shipping_address,city,status,total_amount,shipping_cost,
        discount,payment_method,coupon_code,items,notes)
        VALUES (?,?,?,?,?,?,'new',?,?,?,'cod',?,?,?)`,
        [
          orderNumber,
          customerId,
          customerName,
          customerPhone,
          shippingAddress,
          city,
          total,
          shippingCost,
          discount,
          couponCode,
          JSON.stringify(lineItems),
          body.notes ? String(body.notes) : null,
        ]
      );

    await connection.commit();

    const orderId = Number(insertOrder.insertId);

    // Telegram notification
    if (
      process.env.TELEGRAM_BOT_TOKEN &&
      process.env.TELEGRAM_CHAT_ID
    ) {
      const message = [
        `🛒 طلب جديد من SIIN OFFICIEL`,
        `━━━━━━━━━━━━━━━━━━`,
        `🧾 رقم الطلب: ${orderNumber}`,
        ``,
        `👤 معلومات الزبون`,
        `الاسم: ${customerName}`,
        `الهاتف: ${customerPhone}`,
        `المدينة: ${city}`,
        `العنوان: ${shippingAddress}`,
        ``,
        `📦 تفاصيل الطلب`,
        ...lineItems.map((item, index) =>
          [
            `${index + 1}. ${item.name}`,
            `الكمية: ${item.quantity}`,
            `الثمن للوحدة: ${item.price} MAD`,
            `المقاس: ${item.size || "غير محدد"}`,
            `اللون: ${item.color || "غير محدد"}`,
          ].join("\n")
        ),
        ``,
        `💰 تفاصيل الأداء`,
        `المجموع قبل التخفيض: ${subtotal} MAD`,
        `التوصيل: ${shippingCost} MAD`,
        `التخفيض: ${discount} MAD`,
        `كود التخفيض: ${couponCode || "لا يوجد"}`,
        `المجموع النهائي: ${total} MAD`,
        ``,
        `📝 ملاحظات الزبون: ${
          body.notes ? String(body.notes) : "لا توجد"
        }`,
        `💳 طريقة الأداء: الدفع عند الاستلام (COD)`,
        `━━━━━━━━━━━━━━━━━━`,
      ].join("\n");

      try {
        const telegramResponse = await fetch(
          `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              chat_id: process.env.TELEGRAM_CHAT_ID,
              text: message,
            }),
          }
        );

        if (!telegramResponse.ok) {
          console.error(
            "Telegram notification failed:",
            await telegramResponse.text()
          );
        }
      } catch (err) {
        console.error("Telegram notification failed:", err);
      }
    }

    return NextResponse.json({
      success: true,
      order: {
        id: orderId,
        orderNumber,
        customerName,
        customerPhone,
        city,
        shippingAddress,
        subtotal,
        shippingCost,
        discount,
        total,
        currency: "MAD",
        items: lineItems,
        notes: body.notes || "",
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("Order API error:", error);

    const message =
      error instanceof Error ? error.message : "";

    return NextResponse.json(
      {
        success: false,
        error:
          message.includes("المتوفر") ||
          message.includes("غير متوفر")
            ? message
            : "تعذّر إنشاء الطلب. حاول مرة أخرى.",
      },
      { status: 400 }
    );
  } finally {
    connection?.release();
  }
}

export async function GET() {
  try {
    const allOrders = await db.select().from(orders);

    return NextResponse.json({ orders: allOrders });
  } catch (error) {
    console.error("Orders fetch failed:", error);

    return NextResponse.json(
      { orders: [] },
      { status: 500 }
    );
  }
}

