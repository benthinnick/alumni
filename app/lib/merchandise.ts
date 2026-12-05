export const merchandise = [
  { id: "hoodie", image: "/images/merch/hoodie.svg" },
  { id: "tshirt", image: "/images/merch/tshirt.svg" },
  { id: "cap", image: "/images/merch/cap.svg" },
  { id: "tote", image: "/images/merch/tote.svg" },
  { id: "mug", image: "/images/merch/mug.svg" },
  { id: "notebook", image: "/images/merch/notebook.svg" },
] as const;

export type MerchandiseId = (typeof merchandise)[number]["id"];
