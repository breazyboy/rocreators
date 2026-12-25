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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      discord_verifications: {
        Row: {
          discord_id: string
          discord_username: string
          roblox_id: number
          roblox_username: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          discord_id: string
          discord_username: string
          roblox_id: number
          roblox_username: string
          verified_at?: string
        }
        Update: {
          discord_id?: string
          discord_username?: string
          roblox_id?: number
          roblox_username?: string
          verified_at?: string
        }
        Relationships: []
      }
      marketplace_challenges: {
        Row: {
          expires_at: string
          phrase: string
          roblox_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          phrase: string
          roblox_id: number
          user_id: string
        }
        Update: {
          expires_at?: string
          phrase?: string
          roblox_id?: number
          user_id?: string
        }
        Relationships: []
      }
      marketplace_links: {
        Row: {
          roblox_id: number
          user_id: string
          username: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          roblox_id: number
          user_id: string
          username: string
          verified_at?: string
        }
        Update: {
          roblox_id?: number
          user_id?: string
          username?: string
          verified_at?: string
        }
        Relationships: []
      }
      marketplace_listings: {
        Row: {
          accept_offers: boolean
          assets: string
          category: string
          conditions: string
          created_at: string
          currency: string
          description: string
          featured: boolean
          id: string
          minimum_offer: number
          name: string
          place_id: number
          price: number
          roblox_id: number
          screenshots: string[]
          seller_id: string
          seller_name: string
          staff_note: string
          stats: NonNullable<Json>
          status: string
          thumbnail: string
          universe_id: number
        }
        ComputedFields: never
        Insert: {
          accept_offers?: boolean
          assets?: string
          category: string
          conditions?: string
          created_at?: string
          currency: string
          description: string
          featured?: boolean
          id?: string
          minimum_offer?: number
          name: string
          place_id: number
          price: number
          roblox_id: number
          screenshots?: string[]
          seller_id: string
          seller_name: string
          staff_note?: string
          stats?: NonNullable<Json>
          status?: string
          thumbnail?: string
          universe_id: number
        }
        Update: {
          accept_offers?: boolean
          assets?: string
          category?: string
          conditions?: string
          created_at?: string
          currency?: string
          description?: string
          featured?: boolean
          id?: string
          minimum_offer?: number
          name?: string
          place_id?: number
          price?: number
          roblox_id?: number
          screenshots?: string[]
          seller_id?: string
          seller_name?: string
          staff_note?: string
          stats?: NonNullable<Json>
          status?: string
          thumbnail?: string
          universe_id?: number
        }
        Relationships: []
      }
      marketplace_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          listing_id: string
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          listing_id: string
          recipient_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          listing_id?: string
          recipient_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          listing_id: string
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          listing_id: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          listing_id?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_notifications_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_offers: {
        Row: {
          amount: number
          buyer_id: string
          created_at: string
          expires_at: string
          id: string
          listing_id: string
          seller_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          buyer_id: string
          created_at?: string
          expires_at?: string
          id?: string
          listing_id: string
          seller_id: string
          status?: string
        }
        Update: {
          amount?: number
          buyer_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          listing_id?: string
          seller_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_offers_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_reports: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          reason: string
          resolved: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          reason: string
          resolved?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          reason?: string
          resolved?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_reports_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_saves: {
        Row: {
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          listing_id: string
          user_id: string
        }
        Update: {
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_saves_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_suspensions: {
        Row: {
          created_at: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      marketplace_transactions: {
        Row: {
          amount: number
          buyer_confirmed: boolean
          buyer_id: string
          created_at: string
          currency: string
          id: string
          listing_id: string
          note: string
          seller_confirmed: boolean
          seller_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          buyer_confirmed?: boolean
          buyer_id: string
          created_at?: string
          currency: string
          id?: string
          listing_id: string
          note?: string
          seller_confirmed?: boolean
          seller_id: string
          status?: string
        }
        Update: {
          amount?: number
          buyer_confirmed?: boolean
          buyer_id?: string
          created_at?: string
          currency?: string
          id?: string
          listing_id?: string
          note?: string
          seller_confirmed?: boolean
          seller_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_transactions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      member_bans: {
        Row: {
          created_at: string
          created_by: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          reason?: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      moderation_actions: {
        Row: {
          action: string
          created_at: string
          handle: string
          id: string
          reason: string
          staff_user_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          handle?: string
          id?: string
          reason?: string
          staff_user_id: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          handle?: string
          id?: string
          reason?: string
          staff_user_id?: string
          user_id?: string
        }
        Relationships: []
      }
      portfolio_projects: {
        Row: {
          created_at: string
          description: string
          id: string
          image_url: string | null
          link_url: string | null
          portfolio_id: string
          position: number
          role: string
          title: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          link_url?: string | null
          portfolio_id: string
          position?: number
          role?: string
          title: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          link_url?: string | null
          portfolio_id?: string
          position?: number
          role?: string
          title?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_projects_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_projects_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolios: {
        Row: {
          avatar_url: string | null
          bio: string
          created_at: string
          display_name: string
          experience: string
          featured: boolean
          handle: string
          headline: string
          id: string
          location: string
          open_to_work: boolean
          published: boolean
          skills: string[]
          socials: NonNullable<Json>
          specialties: string[]
          staff_hidden: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string
          created_at?: string
          display_name: string
          experience?: string
          featured?: boolean
          handle: string
          headline?: string
          id?: string
          location?: string
          open_to_work?: boolean
          published?: boolean
          skills?: string[]
          socials?: NonNullable<Json>
          specialties?: string[]
          staff_hidden?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string
          created_at?: string
          display_name?: string
          experience?: string
          featured?: boolean
          handle?: string
          headline?: string
          id?: string
          location?: string
          open_to_work?: boolean
          published?: boolean
          skills?: string[]
          socials?: NonNullable<Json>
          specialties?: string[]
          staff_hidden?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      staff_members: {
        Row: {
          created_at: string
          department: string
          handle: string | null
          id: string
          name: string
          position: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department: string
          handle?: string | null
          id?: string
          name: string
          position?: number
          title: string
        }
        Update: {
          created_at?: string
          department?: string
          handle?: string | null
          id?: string
          name?: string
          position?: number
          title?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verification_attempts: {
        Row: {
          created_at: string
          detail: string
          discord_id: string
          id: string
          outcome: string
          roblox_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string
          discord_id: string
          id?: string
          outcome: string
          roblox_id?: number | null
        }
        Update: {
          created_at?: string
          detail?: string
          discord_id?: string
          id?: string
          outcome?: string
          roblox_id?: number | null
        }
        Relationships: []
      }
      verification_challenges: {
        Row: {
          created_at: string
          discord_id: string
          expires_at: string
          phrase: string
          roblox_id: number
          roblox_username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discord_id: string
          expires_at: string
          phrase: string
          roblox_id: number
          roblox_username: string
        }
        Update: {
          created_at?: string
          discord_id?: string
          expires_at?: string
          phrase?: string
          roblox_id?: number
          roblox_username?: string
        }
        Relationships: []
      }
    }
    Views: {
      leaderboard: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          display_name: string | null
          handle: string | null
          headline: string | null
          id: string | null
          points: number | null
          project_count: number | null
          specialties: string[] | null
        }
        ComputedFields: never
        Relationships: []
      }
      marketplace_stats: {
        Row: {
          active: number | null
          sellers: number | null
          sold: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      marketplace_action: {
        Args: {
          actor: string
          detail?: string
          operation: string
          target: string
          value?: number
        }
        Returns: string
      }
      marketplace_save: {
        Args: { actor: string; fields: Json; listing_id: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "owner" | "staff"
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
    Enums: {
      app_role: ["owner", "staff"],
    },
  },
} as const
