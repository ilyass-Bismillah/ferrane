import { Price } from "@/components/market/price";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { COUNTRIES, ZONES } from "@/data/countries";
import { addPrices } from "@/lib/money";

/** Every region with its costs, times and countries. */
export function ZonePrices() {
  return (
    <div className="space-y-10">
      <Table className="text-base max-sm:text-sm [&_td]:whitespace-normal [&_th]:whitespace-normal">
        <TableHeader>
          <TableRow>
            <TableHead>Region</TableHead>
            <TableHead>Standard</TableHead>
            <TableHead>Free from</TableHead>
            <TableHead>Express</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ZONES.map((zone) => (
            <TableRow key={zone.id}>
              <TableCell className="py-4 font-medium">{zone.name}</TableCell>
              <TableCell><Price prices={zone.fees} /><span className="block text-sm text-muted-foreground">{zone.days.join("–")} working days</span></TableCell>
              <TableCell><Price prices={zone.free_over} /></TableCell>
              <TableCell>
                <Price prices={addPrices([zone.fees, zone.express.extra])} />
                <span className="block text-sm text-muted-foreground">{zone.express.days.join("–")} working days</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <dl className="grid gap-x-12 gap-y-6 sm:grid-cols-2">
        {ZONES.map((zone) => (
          <div key={zone.id}>
            <dt className="font-semibold">{zone.name}</dt>
            <dd className="mt-1 text-muted-foreground">
              {COUNTRIES.filter((country) => country.zone.id === zone.id).map(({ name }) => name).join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
