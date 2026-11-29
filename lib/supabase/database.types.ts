export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole = 'owner' | 'tester';

export type Profile = {
  id: string;
  full_name: string;
  role: AppRole;
  country: string | null;
  bio: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
};

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        Profile,
        Omit<Profile, 'created_at' | 'updated_at'> &
          Partial<Pick<Profile, 'created_at' | 'updated_at'>>,
        Partial<Omit<Profile, 'id' | 'role' | 'created_at'>>
      >;
      owner_profiles: Table<
        {
          user_id: string;
          project_name: string;
          project_description: string;
          owner_type: 'individual' | 'startup' | 'company';
          website_url: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          user_id: string;
          project_name: string;
          project_description: string;
          owner_type: 'individual' | 'startup' | 'company';
          website_url?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Record<string, never>
      >;
      tester_profiles: Table<
        {
          user_id: string;
          experience_level: 'beginner' | 'intermediate' | 'experienced';
          skills: string[];
          devices: string[];
          platforms: string[];
          portfolio_url: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          user_id: string;
          experience_level: 'beginner' | 'intermediate' | 'experienced';
          skills: string[];
          devices: string[];
          platforms: string[];
          portfolio_url?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Record<string, never>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      create_user_profile: {
        Args: {
          p_full_name: string;
          p_role: AppRole;
        };
        Returns: undefined;
      };
      complete_owner_onboarding: {
        Args: {
          p_full_name: string;
          p_project_name: string;
          p_project_description: string;
          p_owner_type: 'individual' | 'startup' | 'company';
          p_country?: string | null;
          p_bio?: string | null;
          p_website_url?: string | null;
        };
        Returns: undefined;
      };
      complete_tester_onboarding: {
        Args: {
          p_full_name: string;
          p_country: string;
          p_bio: string;
          p_experience_level: 'beginner' | 'intermediate' | 'experienced';
          p_skills: string[];
          p_devices: string[];
          p_platforms: string[];
          p_portfolio_url?: string | null;
        };
        Returns: undefined;
      };
    };
    Enums: {
      app_role: AppRole;
    };
    CompositeTypes: Record<string, never>;
  };
};
