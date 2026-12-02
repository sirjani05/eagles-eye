export type ProviderRow = {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  location: string | null;
  website: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  created_at: string;
  updated_at: string;
};

export type CourseRow = {
  id: string;
  provider_id: string;
  title: string;
  description: string | null;
  course_type: string;
  schedule: string | null;
  format: "online" | "in-person" | "hybrid";
  location: string | null;
  duration_weeks: number | null;
  price: number | null;
  currency: string;
  status: "draft" | "pending_review" | "published" | "rejected";
  created_at: string;
  updated_at: string;
};

type Table<
  Row extends Record<string, unknown>,
  Insert extends Record<string, unknown>,
  Update extends Record<string, unknown> = Partial<Insert>,
> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      providers: Table<
        ProviderRow,
        Omit<ProviderRow, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        }
      >;
      courses: Table<
        CourseRow,
        Omit<CourseRow, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        }
      >;
      course_moderation: Table<
        {
          id: string;
          course_id: string;
          reviewer_id: string;
          decision: "approved" | "rejected";
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          course_id: string;
          reviewer_id: string;
          decision: "approved" | "rejected";
          notes?: string | null;
          created_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      get_my_provider_phone: {
        Args: Record<string, never>;
        Returns: string | null;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
