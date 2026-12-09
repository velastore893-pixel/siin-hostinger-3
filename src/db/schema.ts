import {
  mysqlTable,
  int,
  varchar,
  text,
  longtext,
  decimal,
  boolean,
  timestamp,
  json,
  unique,
  type AnyMySqlColumn,
} from "drizzle-orm/mysql-core";

export const adminUsers = mysqlTable("admin_users", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).default("admin"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),

  name: varchar("name", { length: 255 }).notNull(),

  nameAr: varchar("name_ar", { length: 255 }),

  slug: varchar("slug", { length: 255 })
    .notNull()
    .unique(),

  description: text("description"),

  image: text("image"),

  // null = main category
  // example:
  // Clubs -> null
  // Wydad -> parentId = Clubs ID
  parentId: int("parent_id").references(
    (): AnyMySqlColumn => categories.id,
    {
      onDelete: "set null",
    }
  ),

  isActive: boolean("is_active").default(true),

  sortOrder: int("sort_order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
});

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),

  name: varchar("name", { length: 255 }).notNull(),

  nameAr: varchar("name_ar", { length: 255 }),

  slug: varchar("slug", { length: 255 })
    .notNull()
    .unique(),

  description: text("description"),

  descriptionAr: text("description_ar"),

  price: decimal("price", {
    precision: 10,
    scale: 2,
  }).notNull(),

  comparePrice: decimal("compare_price", {
    precision: 10,
    scale: 2,
  }),

  categoryId: int("category_id").references(
    () => categories.id
  ),

  images: json("images")
    .$type<string[]>()
    ,

  // Optional product video shown inside the product gallery.
  videoUrl: text("video_url"),

  sizes: json("sizes")
    .$type<string[]>()
    ,

  colors: json("colors")
    .$type<
      {
        name: string;
        hex: string;
      }[]
    >()
    ,

  stock: int("stock").default(0),

  // Discount applied for each extra item after the first.
  // Example: 40 means qty 2 saves 40 DH, qty 3 saves 80 DH, etc.
  quantityDiscount: int("quantity_discount").default(0),

  sku: varchar("sku", {
    length: 100,
  }),

  isActive: boolean("is_active").default(true),

  isFeatured: boolean("is_featured").default(false),

  isNewArrival: boolean("is_new_arrival").default(false),

  material: varchar("material", {
    length: 255,
  }),

  materialAr: varchar("material_ar", {
    length: 255,
  }),

  relatedProductIds: json("related_product_ids")
    .$type<number[]>()
    ,

  createdAt: timestamp("created_at").defaultNow(),

  updatedAt: timestamp("updated_at").defaultNow(),
});

export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),

  name: varchar("name", {
    length: 255,
  }).notNull(),

  phone: varchar("phone", {
    length: 50,
  }).notNull(),

  email: varchar("email", {
    length: 255,
  }),

  city: varchar("city", {
    length: 255,
  }),

  address: text("address"),

  totalOrders: int("total_orders").default(0),

  totalSpent: decimal("total_spent", {
    precision: 10,
    scale: 2,
  }).default("0"),

  lastOrderAt: timestamp("last_order_at"),

  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),

  orderNumber: varchar("order_number", {
    length: 50,
  })
    .notNull()
    .unique(),

  customerId: int("customer_id").references(
    () => customers.id
  ),

  customerName: varchar("customer_name", {
    length: 255,
  }).notNull(),

  customerEmail: varchar("customer_email", {
    length: 255,
  }),

  customerPhone: varchar("customer_phone", {
    length: 50,
  }),

  shippingAddress: text("shipping_address").notNull(),

  city: varchar("city", {
    length: 255,
  }),

  status: varchar("status", {
    length: 50,
  }).default("new"),

  totalAmount: decimal("total_amount", {
    precision: 10,
    scale: 2,
  }).notNull(),

  shippingCost: decimal("shipping_cost", {
    precision: 10,
    scale: 2,
  }).default("0"),

  discount: decimal("discount", {
    precision: 10,
    scale: 2,
  }).default("0"),

  paymentMethod: varchar("payment_method", {
    length: 50,
  }),

  couponCode: varchar("coupon_code", {
    length: 50,
  }),

  items: json("items").$type<
    {
      productId: number;
      name: string;
      price: number;
      quantity: number;
      size?: string;
      color?: string;
    }[]
  >(),

  notes: text("notes"),

  internalNotes: text("internal_notes"),

  createdAt: timestamp("created_at").defaultNow(),

  updatedAt: timestamp("updated_at").defaultNow(),
});

export const coupons = mysqlTable("coupons", {
  id: int("id").autoincrement().primaryKey(),

  code: varchar("code", {
    length: 50,
  })
    .notNull()
    .unique(),

  type: varchar("type", {
    length: 20,
  }).notNull(),

  value: decimal("value", {
    precision: 10,
    scale: 2,
  }).notNull(),

  minOrderAmount: decimal("min_order_amount", {
    precision: 10,
    scale: 2,
  }),

  maxUses: int("max_uses"),

  usedCount: int("used_count").default(0),

  startDate: timestamp("start_date"),

  endDate: timestamp("end_date"),

  isActive: boolean("is_active").default(true),

  createdAt: timestamp("created_at").defaultNow(),
});

export const heroSlides = mysqlTable("hero_slides", {
  id: int("id").autoincrement().primaryKey(),

  title: varchar("title", {
    length: 255,
  }),

  titleAr: varchar("title_ar", {
    length: 255,
  }),

  subtitle: varchar("subtitle", {
    length: 500,
  }),

  subtitleAr: varchar("subtitle_ar", {
    length: 500,
  }),

  image: text("image"),

  buttonText: varchar("button_text", {
    length: 100,
  }),

  buttonTextAr: varchar("button_text_ar", {
    length: 100,
  }),

  link: text("link"),

  isActive: boolean("is_active").default(true),

  order: int("order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
});

export const banners = mysqlTable("banners", {
  id: int("id").autoincrement().primaryKey(),

  title: varchar("title", {
    length: 255,
  }),

  titleAr: varchar("title_ar", {
    length: 255,
  }),

  subtitle: varchar("subtitle", {
    length: 500,
  }),

  subtitleAr: varchar("subtitle_ar", {
    length: 500,
  }),

  image: text("image"),

  buttonText: varchar("button_text", {
    length: 100,
  }),

  buttonTextAr: varchar("button_text_ar", {
    length: 100,
  }),

  link: text("link"),

  position: varchar("position", {
    length: 50,
  }).default("homepage"),

  isActive: boolean("is_active").default(true),

  order: int("order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
});

export const pages = mysqlTable("pages", {
  id: int("id").autoincrement().primaryKey(),

  title: varchar("title", {
    length: 255,
  }).notNull(),

  titleAr: varchar("title_ar", {
    length: 255,
  }),

  slug: varchar("slug", {
    length: 255,
  })
    .notNull()
    .unique(),

  content: text("content"),

  contentAr: text("content_ar"),

  metaDescription: text("meta_description"),

  isActive: boolean("is_active").default(true),

  createdAt: timestamp("created_at").defaultNow(),

  updatedAt: timestamp("updated_at").defaultNow(),
});

export const testimonials = mysqlTable("testimonials", {
  id: int("id").autoincrement().primaryKey(),

  customerName: varchar("customer_name", {
    length: 255,
  }).notNull(),

  customerCity: varchar("customer_city", {
    length: 255,
  }),

  rating: int("rating").default(5),

  text: text("text").notNull(),

  isActive: boolean("is_active").default(true),

  sortOrder: int("sort_order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
});

export const uploadedFiles = mysqlTable("uploaded_files", {
  id: int("id").autoincrement().primaryKey(),

  filename: varchar("filename", {
    length: 255,
  }).notNull(),

  originalName: varchar("original_name", {
    length: 255,
  }),

  mimeType: varchar("mime_type", {
    length: 100,
  }),

  data: longtext("data").notNull(),

  url: varchar("url", {
    length: 500,
  }).notNull(),

  size: int("size"),

  createdAt: timestamp("created_at").defaultNow(),
});

export const productOffers = mysqlTable(
  "product_offers",
  {
    id: int("id").autoincrement().primaryKey(),

    productId: int("product_id").references(
      () => products.id
    ),

    name: varchar("name", {
      length: 255,
    }).notNull(),

    nameAr: varchar("name_ar", {
      length: 255,
    }),

    quantity: int("quantity").notNull(),

    price: decimal("price", {
      precision: 10,
      scale: 2,
    }).notNull(),

    originalPrice: decimal("original_price", {
      precision: 10,
      scale: 2,
    }),

    promoText: varchar("promo_text", {
      length: 255,
    }),

    promoTextAr: varchar("promo_text_ar", {
      length: 255,
    }),

    isActive: boolean("is_active").default(true),

    isDefault: boolean("is_default").default(false),

    sortOrder: int("sort_order").default(0),

    createdAt: timestamp("created_at").defaultNow(),
  }
);

export const storeSettings = mysqlTable(
  "store_settings",
  {
    id: int("id").autoincrement().primaryKey(),

    key: varchar("key", {
      length: 255,
    })
      .notNull()
      .unique(),

    value: text("value"),

    updatedAt: timestamp("updated_at").defaultNow(),
  }
);

export const offers = mysqlTable("offers", {
  id: int("id").autoincrement().primaryKey(),

  name: varchar("name", {
    length: 255,
  }).notNull(),

  nameAr: varchar("name_ar", {
    length: 255,
  }),

  quantity: int("quantity")
    .notNull()
    .default(1),

  price: decimal("price", {
    precision: 10,
    scale: 2,
  }).notNull(),

  originalPrice: decimal("original_price", {
    precision: 10,
    scale: 2,
  }),

  badge: varchar("badge", {
    length: 100,
  }),

  badgeAr: varchar("badge_ar", {
    length: 100,
  }),

  isActive: boolean("is_active").default(true),

  isDefault: boolean("is_default").default(false),

  sortOrder: int("sort_order").default(0),

  createdAt: timestamp("created_at").defaultNow(),

  updatedAt: timestamp("updated_at").defaultNow(),
});
