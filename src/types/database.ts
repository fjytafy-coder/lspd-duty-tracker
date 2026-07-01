export type Rank = {
  id: string;
  name: string;
  level: number;
  color: string;
  created_at: string;
};

export type Officer = {
  id: string;
  user_id: string | null;
  discord_username: string;
  discord_id: string | null;
  discord_avatar: string | null;
  display_name: string | null;
  rank_id: string | null;
  is_admin: boolean;
  account_linked: boolean;
  on_duty: boolean;
  created_at: string;
};

export type DutyLog = {
  id: string;
  officer_id: string;
  clock_in: string;
  clock_out: string | null;
  created_at: string;
};

export type OfficerWithRank = Officer & { rank: Rank | null };

export type Database = {
  public: {
    Tables: {
      ranks: {
        Row: Rank;
        Insert: Partial<Rank> & { name: string; level: number };
        Update: Partial<Rank>;
        Relationships: [];
      };
      officers: {
        Row: Officer;
        Insert: Partial<Officer> & { discord_username: string };
        Update: Partial<Officer>;
        Relationships: [
          {
            foreignKeyName: "officers_rank_id_fkey";
            columns: ["rank_id"];
            isOneToOne: false;
            referencedRelation: "ranks";
            referencedColumns: ["id"];
          },
        ];
      };
      duty_logs: {
        Row: DutyLog;
        Insert: Partial<DutyLog> & { officer_id: string };
        Update: Partial<DutyLog>;
        Relationships: [
          {
            foreignKeyName: "duty_logs_officer_id_fkey";
            columns: ["officer_id"];
            isOneToOne: false;
            referencedRelation: "officers";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      clock_in_officer: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      clock_out_officer: {
        Args: Record<string, never>;
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
