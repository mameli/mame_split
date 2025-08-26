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
      users: {
        Row: {
          id: string
          email: string
          display_name: string | null
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          display_name?: string | null
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          display_name?: string | null
          avatar_url?: string | null
          created_at?: string
        }
      }
      groups: {
        Row: {
          id: string
          name: string
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_by?: string
          created_at?: string
        }
      }
      group_members: {
        Row: {
          group_id: string
          user_id: string
          role: string
          joined_at: string
        }
        Insert: {
          group_id: string
          user_id: string
          role?: string
          joined_at?: string
        }
        Update: {
          group_id?: string
          user_id?: string
          role?: string
          joined_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          group_id: string
          payer_id: string
          description: string
          amount: number
          currency: string
          created_at: string
        }
        Insert: {
          id?: string
          group_id: string
          payer_id: string
          description: string
          amount: number
          currency?: string
          created_at?: string
        }
        Update: {
          id?: string
          group_id?: string
          payer_id?: string
          description?: string
          amount?: number
          currency?: string
          created_at?: string
        }
      }
      expense_splits: {
        Row: {
          expense_id: string
          user_id: string
          share: number
        }
        Insert: {
          expense_id: string
          user_id: string
          share: number
        }
        Update: {
          expense_id?: string
          user_id?: string
          share?: number
        }
      }
      settlements: {
        Row: {
          id: string
          group_id: string
          from_user: string
          to_user: string
          amount: number
          currency: string
          created_at: string
        }
        Insert: {
          id?: string
          group_id: string
          from_user: string
          to_user: string
          amount: number
          currency?: string
          created_at?: string
        }
        Update: {
          id?: string
          group_id?: string
          from_user?: string
          to_user?: string
          amount?: number
          currency?: string
          created_at?: string
        }
      }
      recurring_rules: {
        Row: {
          id: string
          group_id: string
          payer_id: string
          description: string
          amount: number
          currency: string
          frequency: string
          weekday: number | null
          day_of_month: number | null
          at_time: string
          timezone: string
          split_mode: string
          shares_json: string | null
          start_date: string
          end_date: string | null
          last_run: string | null
          next_run: string | null
          created_at: string
        }
        Insert: {
          id?: string
          group_id: string
          payer_id: string
          description: string
          amount: number
          currency?: string
          frequency: string
          weekday?: number | null
          day_of_month?: number | null
          at_time: string
          timezone?: string
          split_mode: string
          shares_json?: string | null
          start_date?: string
          end_date?: string | null
          last_run?: string | null
          next_run?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          group_id?: string
          payer_id?: string
          description?: string
          amount?: number
          currency?: string
          frequency?: string
          weekday?: number | null
          day_of_month?: number | null
          at_time?: string
          timezone?: string
          split_mode?: string
          shares_json?: string | null
          start_date?: string
          end_date?: string | null
          last_run?: string | null
          next_run?: string | null
          created_at?: string
        }
      }
      recurring_runs: {
        Row: {
          id: string | null
          rule_id: string
          period_key: string
          expense_id: string | null
          run_at: string
        }
        Insert: {
          id?: string | null
          rule_id: string
          period_key: string
          expense_id?: string | null
          run_at?: string
        }
        Update: {
          id?: string | null
          rule_id?: string
          period_key?: string
          expense_id?: string | null
          run_at?: string
        }
      }
    }
    Views: {
      // Will be populated with actual views later
    }
    Functions: {
      // Will be populated with actual functions later
    }
    Enums: {
      // Will be populated with actual enums later
    }
  }
}