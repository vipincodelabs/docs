"use client";

import { Reorder } from "motion/react";
import { useState } from "react";

export default function SortableList() {
  const [tasks, setTasks] = useState(["Sketch", "Prototype", "Review", "Launch"]);

  return (
    <Reorder.Group axis="y" values={tasks} onReorder={setTasks} className="w-64 space-y-2">
      {tasks.map((task) => (
        <Reorder.Item
          key={task}
          value={task}
          whileDrag={{ scale: 1.04 }}
          className="cursor-grab rounded-lg bg-emerald-100 px-4 py-3 text-emerald-900 select-none"
        >
          ☰ {task}
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
