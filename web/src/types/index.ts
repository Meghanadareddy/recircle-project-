export type Role = 'user' | 'factory' | 'admin';

export interface User {
  id: number;
  name: string;
  full_name?: string;
  email: string;
  phone?: string;
  role: Role;
  is_active: boolean;
  is_verified: boolean;
  avatar?: string;
  avatar_url?: string;
  reward_points: number;
  wallet_balance: number;
  fcm_token?: string;
  created_at: string;
}

export interface WasteCategory {
  id: number;
  name: string;
  code: string;
  description?: string;
  icon_url?: string;
  reward_points_per_kg: number;
  base_price_per_kg: number;
  is_active: boolean;
}

export interface WasteListing {
  id: number;
  user_id: number;
  category_id: number;
  title: string;
  description?: string;
  quantity_kg: number;
  estimated_points?: number;
  category_name?: string;
  reward_points_earned?: number;
  status: 'pending' | 'accepted' | 'scheduled' | 'in_transit' | 'collected' | 'processing' | 'completed' | 'cancelled';
  images: string[];
  pickup_address: string;
  latitude?: number;
  longitude?: number;
  category?: WasteCategory;
  user?: User;
  created_at: string;
}

export interface Factory {
  id: number;
  user_id: number;
  name: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  contact_email: string;
  contact_phone: string;
  capacity_kg_per_day?: number;
  accepted_categories?: WasteCategory[];
  rating: number;
  review_count?: number;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
}

export interface PickupRequest {
  id: number;
  waste_listing_id: number;
  factory_id: number;
  user_id: number;
  status: 'requested' | 'accepted' | 'scheduled' | 'driver_assigned' | 'in_transit' | 'arrived' | 'collected' | 'waste_collected' | 'processing' | 'completed' | 'cancelled';
  scheduled_date?: string;
  offered_price?: number;
  driver_name?: string;
  driver_phone?: string;
  vehicle_number?: string;
  tracking_lat?: number;
  tracking_lng?: number;
  actual_weight_kg?: number;
  quantity_kg?: number;
  reward_points?: number;
  final_reward_points?: number;
  factory_name?: string;
  driver?: any;
  pickup?: any;
  cancellation_reason?: string;
  created_at: string;
  completed_at?: string;
  listing?: WasteListing;
  factory?: Factory;
  user?: User;
}

export interface ProcessingStatus {
  id: number;
  pickup_request_id: number;
  stage: 'received' | 'sorting' | 'cleaning' | 'shredding' | 'baling' | 'completed';
  notes?: string;
  created_at: string;
}

export interface FactoryReview {
  id: number;
  factory_id: number;
  user_id: number;
  pickup_request_id: number;
  rating: number;
  comment?: string;
  user?: User;
  created_at: string;
}

export interface RewardTransaction {
  id: number;
  user_id: number;
  points: number;
  type: 'credit' | 'debit' | 'adjustment' | 'payout';
  amount?: number;
  description: string;
  created_at: string;
}

export interface NotificationItem {
  id: number;
  user_id: number;
  title: string;
  body: string;
  type: 'pickup' | 'reward' | 'chat' | 'system';
  reference_id?: number;
  reference_type?: string;
  is_read: boolean;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  pickup_request_id: number;
  sender_id: number;
  receiver_id: number;
  message: string;
  is_read: boolean;
  created_at: string;
  sender?: User;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  errors?: any;
  meta?: {
    total?: number;
    limit?: number;
    offset?: number;
    page?: number;
  };
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthResponseData {
  user: User;
  tokens: AuthTokens;
}
