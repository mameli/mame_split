'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Group } from '@/types';

interface GroupCardProps {
  group: Group;
  onEdit?: (group: Group) => void;
  onDelete?: (groupId: string) => void;
  onView?: (group: Group) => void;
}

export function GroupCard({ group, onEdit, onDelete, onView }: GroupCardProps) {
  return (
    <Card className="w-full transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{group.name}</CardTitle>
            {group.description && (
              <CardDescription className="mt-1">{group.description}</CardDescription>
            )}
          </div>
          <div className="ml-2 flex gap-2">
            {onView && (
              <Button variant="outline" size="sm" onClick={() => onView(group)}>
                View
              </Button>
            )}
            {onEdit && (
              <Button variant="outline" size="sm" onClick={() => onEdit(group)}>
                Edit
              </Button>
            )}
            {onDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(group.id)}
                className="text-destructive hover:text-destructive"
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-muted-foreground flex justify-between text-sm">
          <span>Created: {new Date(group.created_at).toLocaleDateString()}</span>
          <span>ID: {group.id.slice(0, 8)}...</span>
        </div>
      </CardContent>
    </Card>
  );
}
