export type SimulationMode = 'SUCCESS' | 'FAILURE' | 'RANDOM';

export type CreateOrderPayload = {
  productId: string;
  quantity: number;
  simulationMode?: SimulationMode;
};
