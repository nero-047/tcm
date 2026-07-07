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
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Task {
  id: number; title: string; description: string | null; status: string; priority: string;
  dueDate: string | null; assigneeId: number | null;
}

const emptyForm = { title: "", description: "", status: "todo", priority: "medium", dueDate: "" };

export default function TasksPage() {
  const params = useParams<{ tenantSlug: string }>();
  const slug = params.tenantSlug;
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: items = [] } = useQuery({
    queryKey: ["tasks", slug],
    queryFn: () => listEntities<Task>(slug, "tasks"),
  });

  const createMut = useMutation({
    mutationFn: (d: typeof form) => createEntity(slug, "tasks", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tasks", slug] }); setOpen(false); reset(); },
  });
  const updateMut = useMutation({
    mutationFn: ({ id, d }: { id: number; d: typeof form }) => updateEntity(slug, "tasks", id, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tasks", slug] }); setOpen(false); reset(); },
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteEntity(slug, "tasks", id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks", slug] }),
  });

  function reset() { setForm(emptyForm); setEditing(null); }
  function openEdit(t: Task) { setEditing(t); setForm({ title: t.title, description: t.description ?? "", status: t.status, priority: t.priority, dueDate: t.dueDate ?? "" }); setOpen(true); }
  function handleSubmit() {
    const d = { ...form };
    if (editing) updateMut.mutate({ id: editing.id, d });
    else createMut.mutate(d);
  }

  const statusColors: Record<string, string> = { todo: "bg-gray-500", in_progress: "bg-blue-500", done: "bg-green-500" };
  const priorityColors: Record<string, string> = { low: "bg-gray-400", medium: "bg-yellow-500", high: "bg-red-500" };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
          <DialogTrigger render={<Button><Plus className="mr-2 h-4 w-4" />Add Task</Button>} />
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Task</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v ?? "todo" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todo">To Do</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="done">Done</SelectItem>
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
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input id="dueDate" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                {editing ? "Update" : "Create"} Task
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
                <TableHead>Title</TableHead><TableHead>Status</TableHead><TableHead>Priority</TableHead><TableHead>Due Date</TableHead><TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.title}</TableCell>
                  <TableCell><Badge className={statusColors[t.status] ?? "bg-gray-500"}>{t.status.replace("_", " ")}</Badge></TableCell>
                  <TableCell><Badge className={priorityColors[t.priority] ?? "bg-gray-400"}>{t.priority}</Badge></TableCell>
                  <TableCell>{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(t)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteMut.mutate(t.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!items.length && (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No tasks yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
