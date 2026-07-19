/**
 * Rendering and routes depend on these boundaries; science engines never depend
 * on React, the DOM, Canvas or browser storage.
 */
export interface ScientificEngine<Input, State, Output> {
  initialise(input: Input): State;
  evaluate(state: Readonly<State>): Output;
}

export interface ScientificTransition<State, Notice> {
  nextState: State;
  notices: readonly Notice[];
  changed: boolean;
}

export interface EvidenceValidator<Response, Result> {
  validate(response: Readonly<Response>): Result;
}

export interface SemanticRendererModel {
  title: string;
  summary: string;
  facts: readonly Readonly<{ label: string; value: string }>[];
  warnings: readonly string[];
}
