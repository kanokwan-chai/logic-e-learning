import { create } from 'zustand';

interface State {
  score: number | null;
  setScore: (s: number) => void;
}

const useStore = create<State>((set) => ({
  score: null,
  setScore: (s) => set({ score: s })
}));

console.log("Initial:", useStore.getState());

const supabaseData = {
  score: 100
};

useStore.setState({ ...supabaseData });

console.log("After setState:", useStore.getState());
