"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listEntities, createEntity, updateEntity, deleteEntity } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Contact {
  id: number;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  companyId: number | null;
}

const emptyForm = { firstName: "", lastName: "", email: "", phone: "" };

export default function ContactsPage() {
  const params = useParams<{ tenantSlug: string }>();
  const slug = params.tenantSlug;
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: contacts = [] } = useQuery({
    queryKey: ["contacts", slug],
    queryFn: () => listEntities<Contact>(slug, "contacts"),
  });

  const createMut = useMutation({
    mutationFn: (d: typeof form) => createEntity(slug, "contacts", d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["contacts", slug] }); setOpen(false); reset(); },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, d }: { id: number; d: typeof form }) => updateEntity(slug, "contacts", id, d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["contacts", slug] }); setOpen(false); reset(); },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteEntity(slug, "contacts", id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contacts", slug] }),
  });

  function reset() { setForm(emptyForm); setEditing(null); }

  function openEdit(c: Contact) { setEditing(c); setForm({ firstName: c.firstName, lastName: c.lastName, email: c.email ?? "", phone: c.phone ?? "" }); setOpen(true); }

  function handleSubmit() {
    const d = { ...form };
    if (editing) updateMut.mutate({ id: editing.id, d });
    else createMut.mutate(d);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Contacts</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
          <DialogTrigger render={<Button><Plus className="mr-2 h-4 w-4" />Add Contact</Button>} />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit" : "Add"} Contact</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                {editing ? "Update" : "Create"} Contact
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
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.firstName} {c.lastName}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteMut.mutate(c.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!contacts.length && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">No contacts yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
