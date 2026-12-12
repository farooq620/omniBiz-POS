import { Link } from "react-router-dom";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import { useOffline } from "../context/OfflineContext";

export default function SyncStatus() {
  const { online, pending, failed, syncing, lastResult, syncNow } = useOffline();

  return (
    <div className="flex items-center gap-2">
      {!online && <Badge tone="warning">Offline</Badge>}

      {pending > 0 && (
        <Button size="sm" variant="outline" disabled={syncing} onClick={syncNow}>
          {syncing ? "Syncing…" : `${pending} unsynced · Sync`}
        </Button>
      )}

      {failed > 0 && (
        <Link to="/app/pending-sales">
          <Badge tone="danger">{failed} failed</Badge>
        </Link>
      )}

      {pending > 0 && failed === 0 && (
        <Link to="/app/pending-sales" className="text-xs font-semibold text-primary hidden sm:block">View</Link>
      )}

      {lastResult?.synced > 0 && <Badge tone="success">{lastResult.synced} synced</Badge>}
    </div>
  );
}