import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles } from 'lucide-react';
export const HAS_TEMPLATE_DEMO = false;
export function TemplateDemo() {
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Play Arena Platform
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Welcome to the competitive arena. This space is currently dedicated to tournament management and live ranking systems.
        </p>
      </CardContent>
    </Card>
  );
}