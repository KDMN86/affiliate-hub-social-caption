"use client";

import Button from "@/components/ui/Button";

export default function SaveButtons({
  item,
  index,
  onSaveLocal,
  onSaveCloud,
  className = "",
}) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <SaveButtons
        item={item}
        index={index}
        onSaveCloud={onSaveCloud}
        onSaveLocal={onSaveLocal}
      />
    </div>
  );
}
