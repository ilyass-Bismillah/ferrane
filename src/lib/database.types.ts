/**
 * Mirrors supabase/migrations. Once the project is linked, regenerate with
 * `npm run db:types` instead of editing by hand.
 */
type ColorFamily = "white" | "blue" | "green" | "yellow" | "red" | "black";
type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
type TilePattern =
  | "square" | "checker" | "bejmat" | "herringbone" | "triangles"
  | "hexagon" | "scale" | "star-cross" | "khatem";
type UserRole = "customer" | "admin";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Relationships extends unknown[] = []> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: Relationships;
};

type Link<Name extends string, Column extends string, Target extends string> = {
  foreignKeyName: Name;
  columns: [Column];
  isOneToOne: false;
  referencedRelation: Target;
  referencedColumns: ["id"];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<{
        id: string;
        full_name: string;
        phone: string;
        role: UserRole;
        created_at: string;
      }>;
      collections: Table<{
        id: string;
        slug: string;
        name: string;
        description: string;
        position: number;
      }>;
      products: Table<
        {
          id: string;
          collection_id: string;
          slug: string;
          name: string;
          description: string;
          pattern: TilePattern;
          tile_size: string;
          thickness_mm: number;
          pieces_per_box: number;
          box_m2: number;
          is_active: boolean;
          is_featured: boolean;
          created_at: string;
        },
        [Link<"products_collection_id_fkey", "collection_id", "collections">]
      >;
      product_variants: Table<
        {
          id: string;
          product_id: string;
          sku: string;
          name: string;
          color_family: ColorFamily;
          palette: string[];
          price_cents: number;
          stock: number;
          position: number;
          is_active: boolean;
        },
        [Link<"product_variants_product_id_fkey", "product_id", "products">]
      >;
      shipping_zones: Table<{
        id: string;
        name: string;
        cities: string;
        fee_cents: number;
        free_over_cents: number | null;
        eta_days: string;
        position: number;
      }>;
      orders: Table<{
        id: string;
        number: number;
        access_token: string;
        idempotency_key: string;
        user_id: string | null;
        status: OrderStatus;
        full_name: string;
        email: string;
        phone: string;
        address: string;
        city: string;
        note: string;
        zone_name: string;
        payment_method: string;
        subtotal_cents: number;
        shipping_cents: number;
        total_cents: number;
        created_at: string;
      }>;
      order_items: Table<
        {
          id: string;
          order_id: string;
          variant_id: string | null;
          product_name: string;
          variant_name: string;
          sku: string;
          pattern: TilePattern;
          palette: string[];
          box_m2: number;
          unit_price_cents: number;
          quantity: number;
        },
        [Link<"order_items_order_id_fkey", "order_id", "orders">]
      >;
      order_events: Table<
        { id: number; order_id: string; status: OrderStatus; created_at: string },
        [Link<"order_events_order_id_fkey", "order_id", "orders">]
      >;
    };
    Views: Record<never, never>;
    Functions: {
      place_order: {
        Args: {
          p_idempotency_key: string;
          p_items: Json;
          p_zone_id: string;
          p_full_name: string;
          p_email: string;
          p_phone: string;
          p_address: string;
          p_city: string;
          p_note?: string;
        };
        Returns: string;
      };
      get_order_by_token: { Args: { p_token: string }; Returns: Json };
      set_order_status: { Args: { p_order_id: string; p_status: OrderStatus }; Returns: undefined };
      save_product: { Args: { p_product: Json; p_variants: Json }; Returns: string };
    };
    Enums: {
      user_role: UserRole;
      order_status: OrderStatus;
      tile_pattern: TilePattern;
      color_family: ColorFamily;
    };
    CompositeTypes: Record<never, never>;
  };
};

export type Tables<Name extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][Name]["Row"];
export type Enums<Name extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][Name];
