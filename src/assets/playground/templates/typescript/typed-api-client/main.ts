// A typed API client. The "server" lives in the same file (virtual network), so fetch('http://localhost:3000')
// works without any real internet. The point: describe the API once, then let the compiler guard every call.

import http from 'http';

// ---- 1. The contract: routes, response shapes, and a tiny result wrapper ----
interface Course {
  id: number;
  title: string;
  seatsLeft: number;
}

interface ApiError {
  message: string;
}

type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: ApiError };

// ---- 2. A throwaway server with two routes ----
const courses: Course[] = [
  { id: 1, title: 'Intro to Watercolours', seatsLeft: 4 },
  { id: 2, title: 'Basic Pottery', seatsLeft: 0 },
];

const server = http.createServer((req, res) => {
  const send = (status: number, body: unknown): void => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };

  const url = new URL(req.url ?? '/', 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/courses') return send(200, courses);

  const match = /^\/courses\/(\d+)$/.exec(url.pathname);
  if (req.method === 'GET' && match) {
    const course = courses.find((c) => c.id === Number(match[1]));
    return course ? send(200, course) : send(404, { message: `Course ${match[1]} not found` });
  }
  send(405, { message: 'Method not allowed' });
});

// ---- 3. The client: one generic request function, thin typed wrappers on top ----
class CourseClient {
  constructor(private readonly baseUrl: string) {}

  private async request<T>(path: string): Promise<ApiResult<T>> {
    const response = await fetch(this.baseUrl + path);
    if (!response.ok) {
      const error = (await response.json()) as ApiError;
      return { ok: false, status: response.status, error };
    }
    // json() is typed as any; this cast is the single place we trust the server.
    return { ok: true, data: (await response.json()) as T };
  }

  list(): Promise<ApiResult<Course[]>> {
    return this.request<Course[]>('/courses');
  }

  byId(id: number): Promise<ApiResult<Course>> {
    return this.request<Course>(`/courses/${id}`);
  }
}

async function main(): Promise<void> {
  await new Promise<void>((resolve) => server.listen(3000, resolve));
  const client = new CourseClient('http://localhost:3000');

  const all = await client.list();
  if (all.ok) {
    // Inside this branch the compiler knows `data` is Course[].
    console.log(all.data.map((c) => `${c.title} (${c.seatsLeft} seats)`));
  }

  for (const id of [1, 9]) {
    const one = await client.byId(id);
    if (one.ok) {
      console.log('Found:', one.data);
    } else {
      // And here it knows `status` and `error` exist.
      console.log(`Failed with ${one.status}: ${one.error.message}`);
    }
  }

  // Always close the server, otherwise the program keeps waiting for more requests.
  await new Promise<void>((resolve) => server.close(() => resolve()));
  console.log('Server closed');
}

main();

// Gotcha: the compiler cannot verify what the server really sends. For untrusted data,
// validate at runtime (see the type guards template) instead of casting.

/*
Expected output:
[ 'Intro to Watercolours (4 seats)', 'Basic Pottery (0 seats)' ]
Found: { id: 1, title: 'Intro to Watercolours', seatsLeft: 4 }
Failed with 404: Course 9 not found
Server closed
*/
