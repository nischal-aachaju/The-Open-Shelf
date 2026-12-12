import { useState } from "react";
import Input from "./Input";
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Input {...props} type={visible ? "text" : "password"} />
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={visible}
          onChange={() => setVisible(!visible)}
          className="w-4 h-4 accent-brand-600"
        />
        Show password
      </label>
    </div>
  );
}