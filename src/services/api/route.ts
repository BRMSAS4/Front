import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const resp = await fetch("http://209.97.151.222:8003/api/v1/perfil-group/?empresa=01&filial=A001");
    const data = await resp.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ results: [] });
  }
}

//http://209.97.151.222:8003/api/v1/