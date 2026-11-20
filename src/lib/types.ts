export type Mode = "resell" | "swap" | "donate";
export type Condition = "Brand New" | "Like New" | "Good" | "Used";
export type Gender = "Women" | "Men" | "Unisex" | "Kids";
export type ItemStatus = "available" | "reserved" | "swapped" | "sold" | "claimed";
export type Category = "kurti" | "kurta" | "saree" | "lehenga" | "jeans" | "tshirt" | "shirt" | "dress" | "jacket" | "hoodie";

export interface Profile {
  id: string;
  name: string;
  city: string;
  rating: number;
  rehomed: number;
  joined: string;
  tone: string;
  bio: string;
  avatarUrl?: string | null;
  recoins?: number;
}

export interface Item {
  id: string;
  title: string;
  brand: string;
  category: Category;
  gender: Gender;
  size: string;
  condition: Condition;
  mode: Mode;
  price: number | null;
  originalPrice: number | null;
  city: string;
  timesWorn: number;
  images: string[];
  material: string;
  description: string;
  sellerId: string;
  seller?: Profile;
  status: ItemStatus;
  createdAt: string;
  likes: number;
  /** Direct contact details the lister chose to share */
  contact?: Contact;
  /** used for masonry aspect ratio before images load */
  aspect: number;
}

export interface Contact {
  name: string;
  phone?: string;
  email?: string;
}

export interface Match {
  id: string;
  myItem: Item;
  theirItem: Item;
  other: Profile;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  other: Profile;
  item: Item;
  lastMessage: string;
  updatedAt: string;
  unread: number;
}

export interface RecoinTxn {
  id: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface Filters {
  mode?: Mode | "all";
  q?: string;
  sizes?: string[];
  genders?: Gender[];
  categories?: Category[];
  conditions?: Condition[];
  cities?: string[];
  price?: [number, number];
}
