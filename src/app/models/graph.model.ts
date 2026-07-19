export type NodeType = 'skill' | 'project' | 'wishlist';

export interface GraphNodeClick {
  type: NodeType;
  id: number;
  name: string;
}
