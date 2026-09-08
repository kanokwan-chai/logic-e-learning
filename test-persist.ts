import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// mock storage
const storage = {
  getItem: () => JSON.stringify({ state: { score: 0 }, version: 0 }),
  setItem: () => {},
  removeItem: () => {},
};

interface State {
  score: number;
}

const useStore = create<State>()(
  persist(
    () => ({ score: 50 }),
    { name: 'test', storage: createJSONStorage(() => storage) }
  )
);

console.log("Initial:", useStore.getState());
useStore.setState({ score: 100 });
console.log("After setState:", useStore.getState());
