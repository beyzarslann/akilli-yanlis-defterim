import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  AiError,
  buildInstructions,
  buildOutputSchema,
  parseOutput,
  type AiErrorCode,
} from "./analysis.ts";

const CATALOG = [
  {
    id: "tyt-matematik",
    name: "Matematik",
    section: "TYT",
    topics: [{ id: "tyt-matematik-problemler", name: "Problemler" }],
  },
  {
    id: "ayt-matematik",
    name: "Matematik",
    section: "AYT",
    topics: [{ id: "ayt-matematik-turev", name: "Türev" }],
  },
];

const solution = {
  steps: [{ title: "Türev al", body: "f'(x) = 2x" }],
  answer: "C",
  likely_mistake: "Üssü öne almayı unutmak.",
};
const output = {
  is_question: true,
  topic_id: "ayt-matematik-turev",
  confidence: 0.9,
  solution,
};

const parse = (value: unknown) => parseOutput(JSON.stringify(value), CATALOG);
const failsWith = (code: AiErrorCode, run: () => unknown) =>
  assert.throws(run, (e) => e instanceof AiError && e.code === code);

describe("parseOutput", () => {
  test("valid output gets the topic's own subject", () => {
    assert.deepEqual(parse(output), {
      subject_id: "ayt-matematik",
      topic_id: "ayt-matematik-turev",
      confidence: 0.9,
      solution,
    });
  });

  test("unknown topic keeps the solution but clears the topic", () => {
    for (const topic_id of ["none", "ayt-matematik-uydurma"]) {
      assert.deepEqual(parse({ ...output, topic_id }), {
        subject_id: null,
        topic_id: null,
        confidence: 0,
        solution,
      });
    }
  });

  test("photo without a question", () => {
    failsWith("no_question", () =>
      parse({
        is_question: false,
        topic_id: "none",
        confidence: 0,
        solution: { steps: [], answer: "", likely_mistake: "" },
      }),
    );
  });

  test("broken output is rejected", () => {
    failsWith("invalid_output", () => parseOutput("not json", CATALOG));
    failsWith("invalid_output", () => parse(null));
    failsWith("invalid_output", () => parse({ ...output, confidence: 90 }));
    failsWith("invalid_output", () =>
      parse({ ...output, solution: { ...solution, steps: [] } }),
    );
  });
});

describe("request", () => {
  test("schema only allows known topics", () => {
    const schema = buildOutputSchema(CATALOG) as unknown as {
      properties: { topic_id: { enum: string[] } };
    };
    assert.deepEqual(schema.properties.topic_id.enum, [
      "tyt-matematik-problemler",
      "ayt-matematik-turev",
      "none",
    ]);
  });

  test("instructions list topics under section and subject", () => {
    assert.match(
      buildInstructions(CATALOG),
      /## AYT Matematik\n- ayt-matematik-turev: Türev/,
    );
  });
});
