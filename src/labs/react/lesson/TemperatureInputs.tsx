import { useState } from "react";
import type { Language } from "../../../content";

type Unit = "C" | "F";
export function TemperatureInputs({
  initial,
  language,
}: {
  initial: number;
  language: Language;
}) {
  const [reading, setReading] = useState<{ unit: Unit; value: string }>({
    unit: "C",
    value: String(initial),
  });
  const number = Number(reading.value);
  const converted =
    reading.unit === "C" ? number * 1.8 + 32 : (number - 32) / 1.8;
  const other =
    reading.value === "" || !Number.isFinite(converted)
      ? ""
      : String(Number(converted.toFixed(3)));
  return (
    <fieldset className="temperature-inputs">
      <legend>
        {language === "en"
          ? "Try shared state · edit either reading"
          : "Shared state · koi bhi value badlo"}
      </legend>
      {(["C", "F"] as const).map((unit) => (
        <label key={unit}>
          {unit === "C" ? "Celsius" : "Fahrenheit"}
          <input
            type="number"
            step="any"
            value={unit === reading.unit ? reading.value : other}
            onChange={(event) =>
              setReading({ unit, value: event.target.value })
            }
          />
        </label>
      ))}
    </fieldset>
  );
}
