export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      editorial_settings: {
        Row: {
          id: boolean;
          active_categories: Database["public"]["Enums"]["post_category"][];
          featured_post_id: string | null;
          show_newsletter: boolean;
          show_community: boolean;
        };
        Insert: {
          id?: boolean;
          active_categories?: Database["public"]["Enums"]["post_category"][];
          featured_post_id?: string | null;
          show_newsletter?: boolean;
          show_community?: boolean;
        };
        Update: {
          id?: boolean;
          active_categories?: Database["public"]["Enums"]["post_category"][];
          featured_post_id?: string | null;
          show_newsletter?: boolean;
          show_community?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "editorial_settings_featured_post_id_fkey";
            columns: ["featured_post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      newsletter_subscribers: {
        Row: {
          email: string;
          status: string;
          token_hash: string;
          consent_at: string;
          requested_at: string;
          confirmed_at: string | null;
          synced_at: string | null;
        };
        Insert: {
          email: string;
          status?: string;
          token_hash: string;
          consent_at?: string;
          requested_at?: string;
          confirmed_at?: string | null;
          synced_at?: string | null;
        };
        Update: {
          email?: string;
          status?: string;
          token_hash?: string;
          consent_at?: string;
          requested_at?: string;
          confirmed_at?: string | null;
          synced_at?: string | null;
        };
        Relationships: [];
      };
      author_follows: {
        Row: { follower_id: string; following_id: string; created_at: string };
        Insert: { follower_id: string; following_id: string; created_at?: string };
        Update: { follower_id?: string; following_id?: string; created_at?: string };
        Relationships: [
          {
            foreignKeyName: "author_follows_follower_id_fkey";
            columns: ["follower_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "author_follows_following_id_fkey";
            columns: ["following_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      bookmarks: {
        Row: {
          created_at: string;
          post_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          post_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bookmarks_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      comments: {
        Row: {
          author_id: string;
          body: string;
          created_at: string;
          id: string;
          parent_id: string | null;
          post_id: string;
        };
        Insert: {
          author_id: string;
          body: string;
          created_at?: string;
          id?: string;
          parent_id?: string | null;
          post_id: string;
        };
        Update: {
          author_id?: string;
          body?: string;
          created_at?: string;
          id?: string;
          parent_id?: string | null;
          post_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "comments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      likes: {
        Row: {
          created_at: string;
          reaction: string;
          post_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          reaction?: string;
          post_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          reaction?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "likes_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      posts: {
        Row: {
          author_id: string;
          category: Database["public"]["Enums"]["post_category"];
          comment_count: number;
          content: string;
          content_updated_at: string | null;
          cover_image: string | null;
          created_at: string;
          day_number: number | null;
          series_title: string | null;
          series_part: number | null;
          id: string;
          like_count: number;
          published_at: string | null;
          read_minutes: number;
          reflection_prompt: string | null;
          slug: string;
          status: Database["public"]["Enums"]["post_status"];
          subtitle: string | null;
          tags: string[];
          title: string;
          updated_at: string;
          views: number;
        };
        Insert: {
          author_id: string;
          category: Database["public"]["Enums"]["post_category"];
          comment_count?: number;
          content?: string;
          content_updated_at?: string | null;
          cover_image?: string | null;
          created_at?: string;
          day_number?: number | null;
          series_title?: string | null;
          series_part?: number | null;
          id?: string;
          like_count?: number;
          published_at?: string | null;
          read_minutes?: number;
          reflection_prompt?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["post_status"];
          subtitle?: string | null;
          tags?: string[];
          title: string;
          updated_at?: string;
          views?: number;
        };
        Update: {
          author_id?: string;
          category?: Database["public"]["Enums"]["post_category"];
          comment_count?: number;
          content?: string;
          content_updated_at?: string | null;
          cover_image?: string | null;
          created_at?: string;
          day_number?: number | null;
          series_title?: string | null;
          series_part?: number | null;
          id?: string;
          like_count?: number;
          published_at?: string | null;
          read_minutes?: number;
          reflection_prompt?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["post_status"];
          subtitle?: string | null;
          tags?: string[];
          title?: string;
          updated_at?: string;
          views?: number;
        };
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          cover_url: string | null;
          interests: Database["public"]["Enums"]["post_category"][];
          bio: string | null;
          created_at: string;
          display_name: string;
          id: string;
          updated_at: string;
          username: string;
        };
        Insert: {
          avatar_url?: string | null;
          cover_url?: string | null;
          interests?: Database["public"]["Enums"]["post_category"][];
          bio?: string | null;
          created_at?: string;
          display_name: string;
          id: string;
          updated_at?: string;
          username: string;
        };
        Update: {
          avatar_url?: string | null;
          cover_url?: string | null;
          interests?: Database["public"]["Enums"]["post_category"][];
          bio?: string | null;
          created_at?: string;
          display_name?: string;
          id?: string;
          updated_at?: string;
          username?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          comment_id: string | null;
          created_at: string;
          id: string;
          post_id: string | null;
          reason: string;
          reporter_id: string;
          resolved: boolean;
        };
        Insert: {
          comment_id?: string | null;
          created_at?: string;
          id?: string;
          post_id?: string | null;
          reason: string;
          reporter_id: string;
          resolved?: boolean;
        };
        Update: {
          comment_id?: string | null;
          created_at?: string;
          id?: string;
          post_id?: string | null;
          reason?: string;
          reporter_id?: string;
          resolved?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "reports_comment_id_fkey";
            columns: ["comment_id"];
            isOneToOne: false;
            referencedRelation: "comments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      claim_application_quota: {
        Args: { p_scope: string; p_bucket: string; p_limit: number };
        Returns: boolean;
      };
      claim_newsletter_confirmation: {
        Args: { p_email: string; p_hash: string; p_limit: number };
        Returns: boolean;
      };
      record_qualified_view: {
        Args: { p_slug: string; p_visitor: string };
        Returns: boolean;
      };
      admin_site_stats: {
        Args: Record<PropertyKey, never>;
        Returns: {
          total_posts: number;
          published_posts: number;
          total_views: number;
          open_reports: number;
        }[];
      };
      following_feed_ids: {
        Args: { page_offset?: number; page_size?: number };
        Returns: { post_id: string }[];
      };
      author_public_stats: {
        Args: { target_id: string };
        Returns: { followers: number; following: number; published: number; likes: number }[];
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      increment_post_views: { Args: { _slug: string }; Returns: undefined };
    };
    Enums: {
      app_role: "admin" | "moderator" | "user";
      post_category:
        | "stories"
        | "journeys"
        | "ideas"
        | "creativity"
        | "learning"
        | "business"
        | "people"
        | "technology";
      post_status: "draft" | "published";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      post_category: [
        "stories",
        "journeys",
        "ideas",
        "creativity",
        "learning",
        "business",
        "people",
        "technology",
      ],
      post_status: ["draft", "published"],
    },
  },
} as const;
