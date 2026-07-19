"use client";

import { useState } from "react";
import { CELL_PROCESSES } from "@/src/science/cells/processes-engine";

export function ProcessFlowExplorer() {
  const [active, setActive] = useState<
    "photosynthesis" | "cellular-respiration"
  >("photosynthesis");
  const [channel, setChannel] = useState<"matter" | "energy">("matter");
  const [step, setStep] = useState(0);
  const process = CELL_PROCESSES.find((entry) => entry.id === active)!;
  const matter =
    step === 0
      ? `Inputs: ${process.matterInputs.join(" + ")}`
      : `Outputs: ${process.matterOutputs.join(" + ")}`;
  return (
    <section
      className="learning-section process-flow-explorer"
      aria-labelledby="process-flow-title"
    >
      <p className="eyebrow">Linked conceptual process models</p>
      <h2 id="process-flow-title">Trace one channel at a time</h2>
      <p>
        The two models are linked because a product of one can be an input to
        the other. This is a simplified overview of many steps, not an animation
        of individual molecules.
      </p>
      <fieldset>
        <legend>Select a process</legend>
        {CELL_PROCESSES.map((entry) => (
          <label key={entry.id}>
            <input
              type="radio"
              name="process-explorer"
              checked={active === entry.id}
              onChange={() => {
                setActive(entry.id);
                setStep(0);
              }}
              data-control-id={`PROCESS-MODEL:process-${entry.id}`}
            />{" "}
            {entry.label}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Show a channel</legend>
        <label>
          <input
            type="radio"
            name="process-channel"
            checked={channel === "matter"}
            onChange={() => setChannel("matter")}
            data-control-id="PROCESS-MODEL:channel-matter"
          />{" "}
          Matter
        </label>
        <label>
          <input
            type="radio"
            name="process-channel"
            checked={channel === "energy"}
            onChange={() => setChannel("energy")}
            data-control-id="PROCESS-MODEL:channel-energy"
          />{" "}
          Energy transfer
        </label>
      </fieldset>
      <div
        className="process-flow"
        role="img"
        aria-label={`${process.label}: ${channel === "matter" ? matter : process.energyModel}`}
      >
        <div>
          <strong>{process.label}</strong>
          <span>{process.location}</span>
        </div>
        <span aria-hidden="true">→</span>
        <div>{channel === "matter" ? matter : process.energyModel}</div>
      </div>
      <div className="button-row">
        <button
          type="button"
          onClick={() => setStep(0)}
          disabled={step === 0}
          data-control-id="PROCESS-MODEL:show-inputs"
        >
          Show inputs
        </button>
        <button
          type="button"
          onClick={() => setStep(1)}
          disabled={step === 1}
          data-control-id="PROCESS-MODEL:show-outputs"
        >
          Show outputs
        </button>
        <button
          type="button"
          onClick={() => {
            setActive("photosynthesis");
            setChannel("matter");
            setStep(0);
          }}
          data-control-id="PROCESS-MODEL:reset"
        >
          Reset process model
        </button>
      </div>
      <p role="status" className="model-note">
        {channel === "matter" ? matter : process.energyModel}{" "}
        {process.occurrence}
      </p>
    </section>
  );
}
