import { elegir } from "@/motor/damas";
self.onmessage = (e: MessageEvent) => self.postMessage({ id: e.data.id, jugada: elegir(e.data.t, e.data.lado, e.data.nivel) });
