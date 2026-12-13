import express, { Express, NextFunction, Request, Response } from 'express';
import session from 'express-session';

export interface CartLine {
  sku: string;
  price: number;
  qty: number;
}

const COUPONS: Record<string, number> = { DIWALI10: 10, WELCOME5: 5 }; // percent off

export function createApp(): Express {
  const app = express();
  app.use(express.json());
  app.use(session({ secret: 'test-only-secret', resave: false, saveUninitialized: false }));

  // Price calculation: the endpoint we mostly test.
  app.post('/cart/total', (req: Request, res: Response) => {
    const lines: CartLine[] = req.body.lines ?? [];
    if (!Array.isArray(lines) || lines.length === 0) {
      res.status(400).json({ error: 'lines must be a non-empty array' });
      return;
    }
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    const code: string | undefined = req.body.coupon;
    if (code !== undefined && !(code in COUPONS)) {
      res.status(422).json({ error: `Unknown coupon ${code}` });
      return;
    }
    const discount = code ? Math.round((subtotal * COUPONS[code]) / 100) : 0;
    res.status(200).set('X-Currency', 'INR').json({ subtotal, discount, total: subtotal - discount });
  });

  // A tiny session flow so supertest.agent has cookies to carry around.
  app.post('/login', (req: Request, res: Response) => {
    req.session.user = req.body.name;
    res.json({ ok: true });
  });

  const requireLogin = (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session.user) {
      res.status(401).json({ error: 'login first' });
      return;
    }
    next();
  };

  app.get('/profile', requireLogin, (req: Request, res: Response) => {
    res.json({ name: req.session.user });
  });

  return app;
}
