export type MainCategory = {
  id: string;
  code: string;
  name: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
};

export type SubCategory = {
  id: string;
  main_category_id: string;
  code: string;
  name: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
};

export type Station = {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  created_at: string;
};

export type AgentStatus =
  | 'OFFLINE'
  | 'IDLE'
  | 'WEIGHING'
  | 'STABLE_BELOW'
  | 'PRINTING'
  | 'PRINTED_WAIT_CLEAR'
  | 'PRINT_ERROR';

// Senin yeni tablonun yapısı (tartimlar)
export type Tartim = {
  id: string;
  agirlik: number;
  cay_turu: string;
  created_at: string;
  station_id: string;
};

export type CategorySummaryRow = {
  main_category_code: string;
  main_category_name: string;
  sub_category_code: string;
  sub_category_name: string;
  total_kg: number;
  transaction_count: number;
};

export type Database = {
  public: {
    Tables: {
      main_categories: { Row: MainCategory; Insert: Partial<MainCategory>; Update: Partial<MainCategory> };
      sub_categories: { Row: SubCategory; Insert: Partial<SubCategory>; Update: Partial<SubCategory> };
      stations: { Row: Station; Insert: Partial<Station>; Update: Partial<Station> };
      tartimlar: { Row: Tartim; Insert: Partial<Tartim>; Update: Partial<Tartim> }; // Burayı güncelledik!
    };
    Functions: {
      get_category_summary: {
        Args: { p_start: string; p_end: string };
        Returns: CategorySummaryRow[];
      };
    };
  };
};