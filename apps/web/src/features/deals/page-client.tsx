"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listEntities, createEntity, updateEntity, deleteEntity } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Deal {
  id: number; name: string; value: string; stageId: number; priority: string;
  contactId: number | null; companyId: number | null;
}

const emptyForm = { name: "", value: "", stageId: 1, priority: "medium" };
type Form = typeof emptyForm;

export default function DealsPage() {
  const params = useParams<{ tenantSlug: string }>();
  const slug = params.tenantSlug;
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Deal | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: items = [] } = useQuery({
    queryKey: ["deals", slug],
    queryFn: () => listEntities<Deal>(slug, "deals"),
  });

  const { data: stages = [] } = useQuery({
    queryKey: ["stages", slug],
    queryFn: () => listEntities<{ id: number; name: string; color: string }>(slug, "pipelineStages"),
  });

  const createMut = useMutation({
    mutationFn: (d: typeof form) => createEntity(slug, "deals", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["deals", slug] }); setOpen(false); reset(); },
  });
  const updateMut = useMutation({
    mutationFn: ({ id, d }: { id: number; d: typeof form }) => updateEntity(slug, "deals", id, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["deals", slug] }); setOpen(false); reset(); },
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteEntity(slug, "deals", id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deals", slug] }),
  });

  function reset() { setForm(emptyForm); setEditing(null); }
  function openEdit(d: Deal) { setEditing(d); setForm({ name: d.name, value: d.value, stageId: d.stageId, priority: d.priority }); setOpen(true); }
  function handleSubmit() {
    const d = { ...form, value: String(form.value) };
    if (editing) updateMut.mutate({ id: editing.id, d });
    else createMut.mutate(d);
  }

  const stageMap = Object.fromEntries(stages.map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Deals</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
          <DialogTrigger render={<Button><Plus className="mr-2 h-4 w-4" />Add Deal</Button>} />
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Deal</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="value">Value</Label>
                <Input id="value" type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stage">Stage</Label>
                <Select value={String(form.stageId)} onValueChange={(v) => setForm({ ...form, stageId: Number(v ?? form.stageId) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {stages.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v ?? "medium" })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                {editing ? "Update" : "Create"} Deal
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead><TableHead>Value</TableHead><TableHead>Stage</TableHead><TableHead>Priority</TableHead><TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.name}</TableCell>
                  <TableCell>${Number(d.value).toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge style={{ backgroundColor: stageMap[d.stageId]?.color ?? "#888" }}>
                      {stageMap[d.stageId]?.name ?? d.stageId}
                    </Badge>
                  </TableCell>
                  <TableCell className="capitalize">{d.priority}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(d)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteMut.mutate(d.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!items.length && (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No deals yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
