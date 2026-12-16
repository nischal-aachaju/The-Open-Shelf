export const students = [
  { id: 1, name: "Nirjala", course: "BSC" },
  { id: 2, name: "Norman", course: "BSC" },
  { id: 3, name: "Samir", course: "BSC" },
  { id: 4, name: "Nikesh", course: "BSC" },
];
let nxtId = 5;

export function generateId(){
    return nxtId++;
}