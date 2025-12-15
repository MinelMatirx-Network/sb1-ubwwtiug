export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          username: string | null
          display_name: string | null
          phone: string | null
          avatar_url: string | null
          banner_url: string | null
          birth_date: string | null
          coins: number
          free_post_used: boolean
          received_free_coin: boolean
          is_admin: boolean
          vip_tier: 'none' | 'vip' | 'vip_plus'
          vip_expires_at: string | null
          daily_posts_count: number
          last_post_date: string | null
          posts_reset_at: string | null
          username_last_changed: string | null
          mfa_enabled: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          username?: string | null
          display_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          birth_date?: string | null
          coins?: number
          free_post_used?: boolean
          received_free_coin?: boolean
          is_admin?: boolean
          vip_tier?: 'none' | 'vip' | 'vip_plus'
          vip_expires_at?: string | null
          daily_posts_count?: number
          last_post_date?: string | null
          posts_reset_at?: string | null
          username_last_changed?: string | null
          mfa_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          username?: string | null
          display_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          birth_date?: string | null
          coins?: number
          free_post_used?: boolean
          received_free_coin?: boolean
          is_admin?: boolean
          vip_tier?: 'none' | 'vip' | 'vip_plus'
          vip_expires_at?: string | null
          daily_posts_count?: number
          last_post_date?: string | null
          posts_reset_at?: string | null
          username_last_changed?: string | null
          mfa_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          media_urls: string[]
          contact_number: string
          category: 'heterosexual' | 'gay' | 'lesbiana' | 'trans' | 'bisexual' | null
          location: 'la_paz' | 'santa_cruz' | 'cochabamba' | 'oruro' | 'potosi' | 'chuquisaca' | 'tarija' | 'beni' | 'pando' | null
          is_featured: boolean
          is_active: boolean
          removal_reason: string | null
          deleted_at: string | null
          deleted_by: string | null
          deletion_reason: string | null
          can_appeal: boolean
          appealed: boolean
          created_at: string
          featured_until: string | null
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          media_urls?: string[]
          contact_number: string
          category?: 'heterosexual' | 'gay' | 'lesbiana' | 'trans' | 'bisexual' | null
          location?: 'la_paz' | 'santa_cruz' | 'cochabamba' | 'oruro' | 'potosi' | 'chuquisaca' | 'tarija' | 'beni' | 'pando' | null
          is_featured?: boolean
          is_active?: boolean
          removal_reason?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          deletion_reason?: string | null
          can_appeal?: boolean
          appealed?: boolean
          created_at?: string
          featured_until?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          media_urls?: string[]
          contact_number?: string
          category?: 'heterosexual' | 'gay' | 'lesbiana' | 'trans' | 'bisexual' | null
          location?: 'la_paz' | 'santa_cruz' | 'cochabamba' | 'oruro' | 'potosi' | 'chuquisaca' | 'tarija' | 'beni' | 'pando' | null
          is_featured?: boolean
          is_active?: boolean
          removal_reason?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          deletion_reason?: string | null
          can_appeal?: boolean
          appealed?: boolean
          created_at?: string
          featured_until?: string | null
        }
      }
      coin_transactions: {
        Row: {
          id: string
          user_id: string
          amount: number
          type: 'purchase' | 'spent' | 'admin_grant'
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          type: 'purchase' | 'spent' | 'admin_grant'
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          type?: 'purchase' | 'spent' | 'admin_grant'
          description?: string | null
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          user_id: string
          amount: number
          coins: number
          payment_method: string
          payment_reference: string
          payment_proof_url: string | null
          status: 'pending' | 'approved' | 'rejected'
          rejection_reason: string | null
          created_at: string
          processed_at: string | null
          processed_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          coins: number
          payment_method: string
          payment_reference: string
          payment_proof_url?: string | null
          status?: 'pending' | 'approved' | 'rejected'
          rejection_reason?: string | null
          created_at?: string
          processed_at?: string | null
          processed_by?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          coins?: number
          payment_method?: string
          payment_reference?: string
          payment_proof_url?: string | null
          status?: 'pending' | 'approved' | 'rejected'
          rejection_reason?: string | null
          created_at?: string
          processed_at?: string | null
          processed_by?: string | null
        }
      }
      admin_settings: {
        Row: {
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          setting_key: string
          setting_value: Json
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string
          updated_by?: string | null
        }
      }
      change_requests: {
        Row: {
          id: string
          user_id: string
          request_type: 'password' | 'email'
          current_value: string | null
          new_value: string
          reason: string
          status: 'pending' | 'approved' | 'rejected'
          created_at: string
          processed_at: string | null
          processed_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          request_type: 'password' | 'email'
          current_value?: string | null
          new_value: string
          reason: string
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          processed_at?: string | null
          processed_by?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          request_type?: 'password' | 'email'
          current_value?: string | null
          new_value?: string
          reason?: string
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          processed_at?: string | null
          processed_by?: string | null
        }
      }
      vip_purchases: {
        Row: {
          id: string
          user_id: string
          vip_tier: 'vip' | 'vip_plus'
          amount: number
          payment_method: string
          payment_reference: string
          status: 'pending' | 'approved' | 'rejected'
          duration_days: number
          created_at: string
          processed_at: string | null
          processed_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          vip_tier: 'vip' | 'vip_plus'
          amount: number
          payment_method: string
          payment_reference: string
          status?: 'pending' | 'approved' | 'rejected'
          duration_days?: number
          created_at?: string
          processed_at?: string | null
          processed_by?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          vip_tier?: 'vip' | 'vip_plus'
          amount?: number
          payment_method?: string
          payment_reference?: string
          status?: 'pending' | 'approved' | 'rejected'
          duration_days?: number
          created_at?: string
          processed_at?: string | null
          processed_by?: string | null
        }
      }
      free_coin_claims: {
        Row: {
          id: string
          ip_address: string
          user_id: string | null
          claimed_at: string
          user_agent: string | null
        }
        Insert: {
          id?: string
          ip_address: string
          user_id?: string | null
          claimed_at?: string
          user_agent?: string | null
        }
        Update: {
          id?: string
          ip_address?: string
          user_id?: string | null
          claimed_at?: string
          user_agent?: string | null
        }
      }
      payment_requests: {
        Row: {
          id: string
          user_id: string
          payment_method: 'paypal' | 'qr'
          payment_type: 'coins' | 'vip'
          amount: number
          price: number
          payment_id: string | null
          proof_url: string | null
          status: 'pending' | 'approved' | 'rejected'
          rejection_reason: string | null
          created_at: string
          processed_at: string | null
          processed_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          payment_method: 'paypal' | 'qr'
          payment_type: 'coins' | 'vip'
          amount: number
          price: number
          payment_id?: string | null
          proof_url?: string | null
          status?: 'pending' | 'approved' | 'rejected'
          rejection_reason?: string | null
          created_at?: string
          processed_at?: string | null
          processed_by?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          payment_method?: 'paypal' | 'qr'
          payment_type?: 'coins' | 'vip'
          amount?: number
          price?: number
          payment_id?: string | null
          proof_url?: string | null
          status?: 'pending' | 'approved' | 'rejected'
          rejection_reason?: string | null
          created_at?: string
          processed_at?: string | null
          processed_by?: string | null
        }
      }
      admin_qr_config: {
        Row: {
          id: string
          qr_image_url: string
          instructions: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          id?: string
          qr_image_url: string
          instructions?: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          id?: string
          qr_image_url?: string
          instructions?: string
          updated_at?: string
          updated_by?: string
        }
      }
      user_bans: {
        Row: {
          id: string
          user_id: string
          banned_by: string
          ban_type: 'permanent' | 'temporary'
          reason: string
          banned_at: string
          expires_at: string | null
          is_active: boolean
        }
        Insert: {
          id?: string
          user_id: string
          banned_by: string
          ban_type: 'permanent' | 'temporary'
          reason: string
          banned_at?: string
          expires_at?: string | null
          is_active?: boolean
        }
        Update: {
          id?: string
          user_id?: string
          banned_by?: string
          ban_type?: 'permanent' | 'temporary'
          reason?: string
          banned_at?: string
          expires_at?: string | null
          is_active?: boolean
        }
      }
      conversations: {
        Row: {
          id: string
          user1_id: string
          user2_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user1_id: string
          user2_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user1_id?: string
          user2_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_id: string
          content: string | null
          media_urls: string[]
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_id: string
          content?: string | null
          media_urls?: string[]
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_id?: string
          content?: string | null
          media_urls?: string[]
          is_read?: boolean
          created_at?: string
        }
      }
      support_tickets: {
        Row: {
          id: string
          user_id: string
          subject: string
          message: string
          status: 'open' | 'in_progress' | 'closed'
          priority: 'low' | 'medium' | 'high'
          admin_response: string | null
          admin_id: string | null
          created_at: string
          updated_at: string
          closed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          subject: string
          message: string
          status?: 'open' | 'in_progress' | 'closed'
          priority?: 'low' | 'medium' | 'high'
          admin_response?: string | null
          admin_id?: string | null
          created_at?: string
          updated_at?: string
          closed_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          subject?: string
          message?: string
          status?: 'open' | 'in_progress' | 'closed'
          priority?: 'low' | 'medium' | 'high'
          admin_response?: string | null
          admin_id?: string | null
          created_at?: string
          updated_at?: string
          closed_at?: string | null
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          message: string
          read: boolean
          post_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          message: string
          read?: boolean
          post_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          message?: string
          read?: boolean
          post_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      email_templates: {
        Row: {
          id: string
          template_type: string
          subject: string
          html_content: string
          text_content: string | null
          variables: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          template_type: string
          subject: string
          html_content: string
          text_content?: string | null
          variables?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          template_type?: string
          subject?: string
          html_content?: string
          text_content?: string | null
          variables?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      email_settings: {
        Row: {
          id: string
          smtp_host: string
          smtp_port: number
          smtp_user: string
          smtp_password: string
          smtp_from_email: string
          smtp_from_name: string
          resend_api_key: string | null
          provider: 'smtp' | 'resend'
          is_enabled: boolean
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          smtp_host?: string
          smtp_port?: number
          smtp_user?: string
          smtp_password?: string
          smtp_from_email?: string
          smtp_from_name?: string
          resend_api_key?: string | null
          provider?: 'smtp' | 'resend'
          is_enabled?: boolean
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          smtp_host?: string
          smtp_port?: number
          smtp_user?: string
          smtp_password?: string
          smtp_from_email?: string
          smtp_from_name?: string
          resend_api_key?: string | null
          provider?: 'smtp' | 'resend'
          is_enabled?: boolean
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      password_reset_tokens: {
        Row: {
          id: string
          user_id: string
          token: string
          expires_at: string
          used: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          token: string
          expires_at: string
          used?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          token?: string
          expires_at?: string
          used?: boolean
          created_at?: string
        }
      }
    }
  }
}
