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
      // Will be populated with actual tables later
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