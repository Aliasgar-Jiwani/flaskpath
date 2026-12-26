import type { TicketContent } from '../types/curriculum';
import { u1_1 } from './tickets/u1/u1-1';
import { u1_2 } from './tickets/u1/u1-2';
import { u1_3 } from './tickets/u1/u1-3';
import { u1_4 } from './tickets/u1/u1-4';
import { u1_5 } from './tickets/u1/u1-5';
import { u1_6 } from './tickets/u1/u1-6';
import { u1_7 } from './tickets/u1/u1-7';
import { u1_8 } from './tickets/u1/u1-8';
import { u2_1 } from './tickets/u2/u2-1';
import { u2_2 } from './tickets/u2/u2-2';
import { u2_3 } from './tickets/u2/u2-3';
import { u2_4 } from './tickets/u2/u2-4';
import { u2_5 } from './tickets/u2/u2-5';
import { u2_6 } from './tickets/u2/u2-6';
import { u2_7 } from './tickets/u2/u2-7';
import { u2_8 } from './tickets/u2/u2-8';
import { u3_1 } from './tickets/u3/u3-1';
import { u3_2 } from './tickets/u3/u3-2';
import { u3_3 } from './tickets/u3/u3-3';
import { u3_4 } from './tickets/u3/u3-4';
import { u3_5 } from './tickets/u3/u3-5';
import { u3_6 } from './tickets/u3/u3-6';
import { u3_7 } from './tickets/u3/u3-7';
import { u3_8 } from './tickets/u3/u3-8';
import { u4_1 } from './tickets/u4/u4-1';
import { u4_2 } from './tickets/u4/u4-2';
import { u4_3 } from './tickets/u4/u4-3';
import { u4_4 } from './tickets/u4/u4-4';
import { u4_5 } from './tickets/u4/u4-5';
import { u4_6 } from './tickets/u4/u4-6';
import { u4_7 } from './tickets/u4/u4-7';
import { u4_8 } from './tickets/u4/u4-8';

export const IMPLEMENTED_TICKETS: Record<string, TicketContent> = {
  'u1-1': u1_1,
  'u1-2': u1_2,
  'u1-3': u1_3,
  'u1-4': u1_4,
  'u1-5': u1_5,
  'u1-6': u1_6,
  'u1-7': u1_7,
  'u1-8': u1_8,
  'u2-1': u2_1,
  'u2-2': u2_2,
  'u2-3': u2_3,
  'u2-4': u2_4,
  'u2-5': u2_5,
  'u2-6': u2_6,
  'u2-7': u2_7,
  'u2-8': u2_8,
  'u3-1': u3_1,
  'u3-2': u3_2,
  'u3-3': u3_3,
  'u3-4': u3_4,
  'u3-5': u3_5,
  'u3-6': u3_6,
  'u3-7': u3_7,
  'u3-8': u3_8,
  'u4-1': u4_1,
  'u4-2': u4_2,
  'u4-3': u4_3,
  'u4-4': u4_4,
  'u4-5': u4_5,
  'u4-6': u4_6,
  'u4-7': u4_7,
  'u4-8': u4_8,
};

export function getTicketContent(id: string): TicketContent | undefined {
  return IMPLEMENTED_TICKETS[id];
}

export function isTicketImplemented(id: string): boolean {
  return Boolean(IMPLEMENTED_TICKETS[id]);
}

export const PLAYGROUND_STARTER = `from flask import Flask, jsonify

app = Flask(__name__)

@app.route("/")
def home():
    return """
    <main style="font-family: system-ui, sans-serif; padding: 16px;">
      <h1>Flask Playground</h1>
      <p>Edit <code>app.py</code> and press <strong>Run</strong> to test routes right here.</p>
      <a href="/ping">Try /ping</a>
    </main>
    """

@app.route("/ping")
def ping():
    return jsonify({"status": "ok", "message": "pong from Flask in Pyodide"})
`;
