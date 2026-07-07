"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listEntities, createEntity, updateEntity, deleteEntity } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Company {
  id: number; name: string; website: string | null; industry: string | null;
}

const emptyForm = { name: "", website: "", industry: "" };

export default function CompaniesPage() {
  const params = useParams<{ tenantSlug: string }>();
  const slug = params.tenantSlug;
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Company | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: items = [] } = useQuery({
    queryKey: ["companies", slug],
    queryFn: () => listEntities<Company>(slug, "companies"),
  });

  const createMut = useMutation({
    mutationFn: (d: typeof form) => createEntity(slug, "companies", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["companies", slug] }); setOpen(false); reset(); },
  });
  const updateMut = useMutation({
    mutationFn: ({ id, d }: { id: number; d: typeof form }) => updateEntity(slug, "companies", id, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["companies", slug] }); setOpen(false); reset(); },
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteEntity(slug, "companies", id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["companies", slug] }),
  });

  function reset() { setForm(emptyForm); setEditing(null); }
  function openEdit(c: Company) { setEditing(c); setForm({ name: c.name, website: c.website ?? "", industry: c.industry ?? "" }); setOpen(true); }
  function handleSubmit() {
    const d = { ...form };
    if (editing) updateMut.mutate({ id: editing.id, d });
    else createMut.mutate(d);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Companies</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
          <DialogTrigger render={<Button><Plus className="mr-2 h-4 w-4" />Add Company</Button>} />
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Company</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input id="website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Input id="industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
              </div>
              <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                {editing ? "Update" : "Create"} Company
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
                <TableHead>Name</TableHead><TableHead>Website</TableHead><TableHead>Industry</TableHead><TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.website}</TableCell>
                  <TableCell>{c.industry}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteMut.mutate(c.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!items.length && (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No companies yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
