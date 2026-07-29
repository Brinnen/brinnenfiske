export type Profile = {
  id: string;
  email: string;
  display_name: string | null;
  role: "admin" | "member";
  status: "pending" | "approved" | "blocked";
  created_at: string;
  updated_at?: string;
};

export type EventStatus = "upcoming" | "active" | "completed";

export type Event = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  start_date: string;
  end_date: string | null;
  status: EventStatus;
  created_by: string;
  created_at: string;
};

export type EventParticipant = {
  id: string;
  event_id: string;
  email: string;
  user_id: string | null;
  display_name: string | null;
  role: "owner" | "participant";
  invited_at: string;
  joined_at: string | null;
};

export type ShoppingCategory = "buy" | "pack";

export type ShoppingItem = {
  id: string;
  event_id: string;
  name: string;
  quantity: string | null;
  category: ShoppingCategory;
  checked: boolean;
  checked_by: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type EventPhoto = {
  id: string;
  event_id: string;
  uploaded_by: string;
  file_path: string;
  mime_type: string | null;
  caption: string | null;
  created_at: string;
};

export type Receipt = {
  id: string;
  event_id: string;
  uploaded_by: string;
  file_path: string;
  note: string | null;
  created_at: string;
};

export type QuizQuestionType = "text" | "number" | "participant";

export type QuizQuestion = {
  id: string;
  event_id: string;
  question_text: string;
  question_type: QuizQuestionType;
  sort_order: number;
  created_by: string;
  created_at: string;
};

export type QuizAnswer = {
  id: string;
  question_id: string;
  user_id: string;
  answer_text: string | null;
  answer_number: number | null;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  event_id: string;
  user_id: string;
  content: string;
  created_at: string;
};

export type DiaryPost = {
  id: string;
  event_id: string;
  user_id: string;
  title: string | null;
  content: string;
  created_at: string;
  updated_at: string;
};
