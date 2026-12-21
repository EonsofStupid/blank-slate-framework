export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      cl_authors: {
        Row: {
          bio: string
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          bio?: string
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          bio?: string
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      cl_content_types: {
        Row: {
          created_at: string
          id: string
          name: string
          plural: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          plural: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          plural?: string
          slug?: string
        }
        Relationships: []
      }
      cl_entries: {
        Row: {
          author_id: string | null
          body: string
          content_type_id: string
          created_at: string
          excerpt: string
          featured: boolean
          fields: NonNullable<Json>
          id: string
          media_id: string | null
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body?: string
          content_type_id: string
          created_at?: string
          excerpt?: string
          featured?: boolean
          fields?: NonNullable<Json>
          id?: string
          media_id?: string | null
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          content_type_id?: string
          created_at?: string
          excerpt?: string
          featured?: boolean
          fields?: NonNullable<Json>
          id?: string
          media_id?: string | null
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cl_entries_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "cl_authors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cl_entries_content_type_id_fkey"
            columns: ["content_type_id"]
            isOneToOne: false
            referencedRelation: "cl_content_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cl_entries_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "cl_media"
            referencedColumns: ["id"]
          },
        ]
      }
      cl_entry_terms: {
        Row: {
          entry_id: string
          term_id: string
        }
        ComputedFields: never
        Insert: {
          entry_id: string
          term_id: string
        }
        Update: {
          entry_id?: string
          term_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cl_entry_terms_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "cl_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cl_entry_terms_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "cl_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      cl_field_groups: {
        Row: {
          content_type_id: string
          id: string
          name: string
          position: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          content_type_id: string
          id?: string
          name: string
          position?: number
          slug: string
        }
        Update: {
          content_type_id?: string
          id?: string
          name?: string
          position?: number
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "cl_field_groups_content_type_id_fkey"
            columns: ["content_type_id"]
            isOneToOne: false
            referencedRelation: "cl_content_types"
            referencedColumns: ["id"]
          },
        ]
      }
      cl_fields: {
        Row: {
          group_id: string
          help: string
          id: string
          key: string
          label: string
          options: NonNullable<Json>
          position: number
          required: boolean
          type: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          help?: string
          id?: string
          key: string
          label: string
          options?: NonNullable<Json>
          position?: number
          required?: boolean
          type: string
        }
        Update: {
          group_id?: string
          help?: string
          id?: string
          key?: string
          label?: string
          options?: NonNullable<Json>
          position?: number
          required?: boolean
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "cl_fields_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "cl_field_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      cl_layouts: {
        Row: {
          id: string
          name: string
          page_type: string
          sections: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          page_type: string
          sections?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          page_type?: string
          sections?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      cl_media: {
        Row: {
          alt: string
          caption: string
          created_at: string
          id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string
          caption?: string
          created_at?: string
          id?: string
          url: string
        }
        Update: {
          alt?: string
          caption?: string
          created_at?: string
          id?: string
          url?: string
        }
        Relationships: []
      }
      cl_menu_items: {
        Row: {
          id: string
          label: string
          menu_id: string
          position: number
          url: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          menu_id: string
          position?: number
          url: string
        }
        Update: {
          id?: string
          label?: string
          menu_id?: string
          position?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "cl_menu_items_menu_id_fkey"
            columns: ["menu_id"]
            isOneToOne: false
            referencedRelation: "cl_menus"
            referencedColumns: ["id"]
          },
        ]
      }
      cl_menus: {
        Row: {
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          slug: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      cl_owner: {
        Row: {
          id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          user_id: string
        }
        Update: {
          id?: number
          user_id?: string
        }
        Relationships: []
      }
      cl_settings: {
        Row: {
          footer_text: string
          id: number
          posts_per_page: number
          site_name: string
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          footer_text?: string
          id?: number
          posts_per_page?: number
          site_name: string
          tagline?: string
          updated_at?: string
        }
        Update: {
          footer_text?: string
          id?: number
          posts_per_page?: number
          site_name?: string
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      cl_taxonomies: {
        Row: {
          created_at: string
          id: string
          name: string
          plural: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          plural: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          plural?: string
          slug?: string
        }
        Relationships: []
      }
      cl_terms: {
        Row: {
          description: string
          id: string
          name: string
          position: number
          slug: string
          taxonomy_id: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          id?: string
          name: string
          position?: number
          slug: string
          taxonomy_id: string
        }
        Update: {
          description?: string
          id?: string
          name?: string
          position?: number
          slug?: string
          taxonomy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cl_terms_taxonomy_id_fkey"
            columns: ["taxonomy_id"]
            isOneToOne: false
            referencedRelation: "cl_taxonomies"
            referencedColumns: ["id"]
          },
        ]
      }
      cl_user_roles: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cl_can_edit: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
