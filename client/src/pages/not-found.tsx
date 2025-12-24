import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-t-4 border-t-destructive shadow-lg">
        <CardContent className="pt-6 flex flex-col items-center text-center">
          <AlertCircle className="h-12 w-12 text-destructive mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">404 Page Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The industrial resource you are looking for has been moved or does not exist.
          </p>
          <Link href="/">
            <Button className="btn-primary-industrial">Return to Base</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
