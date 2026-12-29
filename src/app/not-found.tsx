import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/states";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-16">
      <Empty icon={Compass} title="There is no page at this address" body="The link may be old or mistyped.">
        <ButtonLink href="/shop/">Shop everything</ButtonLink>
      </Empty>
    </div>
  );
}
