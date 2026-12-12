import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";

export default function ComingSoonPage({ title }) {
  return (
    <DashboardLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">{title}</h1>
      <Card className="p-10 text-center text-sm text-on-surface-variant">
        This screen is built in a later phase.
      </Card>
    </DashboardLayout>
  );
}