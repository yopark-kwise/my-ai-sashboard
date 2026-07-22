export type Character = {
  id: string;
  name: string;
  age: string;
  appearance: string;
  personality: string;
};

export type SpeechBubble = {
  id: string;
  text: string;
  x: number;
  y: number;
};

export type Panel = {
  id: string;
  scene: string;
  image: string;
  description: string;
  speechBubbles: SpeechBubble[];
};

export type WebtoonProject = {
  title: string;
  storyIdea: string;
  story: string;
  characters: Character[];
  panels: Panel[];
};