export type NCMAArtwork = {
  id: string;
  ncmaLink: string;
  title?: string;
  artist?: string;
  imageUrl?: string;

  created?: string;
  nationality?: string;
  birthDeath?: string;

  // Tour-specific docent content
  theme?: string;
  story?: string;
  activity?: string;
  takeaway?: string;
};