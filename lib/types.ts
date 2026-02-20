export type ServiceItem = {
  id: string;
  name: string;
  price: number;
  duration: number;
};

export type ServiceGroup = {
  id: string;
  title: string;
  items: ServiceItem[];
};

export type ClientData = {
  name: string;
  company: string;
  phone: string;
  email: string;
  notes?: string;
};
