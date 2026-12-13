import { Request, Response } from 'express';
import { getOffices } from '../services/office.service';

export async function listOffices(
  _req: Request,
  res: Response
) {
  const offices = await getOffices();

  res.json({
    success: true,
    data: offices
  });
}