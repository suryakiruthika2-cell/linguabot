
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import noticeBoardData from "@/lib/notice-board-data.json";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, LogOut } from "lucide-react";
import { Separator } from "@/components/ui/separator";


type NoticeMessage = {
  id: string;
  text: string;
  timestamp: string;
  author?: string;
};

export type NoticeItem = {
  id: string;
  title: string;
  date: string; // The creation date of the notice
  messages: NoticeMessage[];
};

type NoticeCategories = "notices" | "circulars" | "scholarships";


// This component now manages its own state for the new update text
const NoticeItemDisplay = ({ item, onAddUpdate, onDeleteMessage }: { item: NoticeItem, onAddUpdate: (id: string, message: NoticeMessage) => void, onDeleteMessage: (noticeId: string, messageId: string) => void }) => {
  const [newUpdate, setNewUpdate] = useState("");

  const handleAddUpdate = () => {
    if (!newUpdate.trim()) return;

    const newUpdateMessage: NoticeMessage = {
        id: `msg-${Date.now()}`,
        text: newUpdate,
        timestamp: new Date().toISOString(),
        author: "Admin"
    };
    onAddUpdate(item.id, newUpdateMessage);
    setNewUpdate("");
  }

  return (
      <AccordionItem value={item.id} key={item.id}>
        <AccordionTrigger>
          <div className="flex justify-between items-center w-full pr-4">
            <span>{item.title}</span>
            <Badge variant="outline">{item.date}</Badge>
          </div>
        </AccordionTrigger>
        <AccordionContent>
           <div className="space-y-4">
            
            {item.messages.map((message) => (
              <div key={message.id} className="flex flex-col p-3 rounded-md border bg-muted/20">
                 <div className="flex justify-between items-start">
                    <p className="text-muted-foreground whitespace-pre-wrap flex-grow pr-4">
                      {message.text}
                    </p>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive/60 hover:text-destructive/80 h-6 w-6 shrink-0"
                        onClick={() => onDeleteMessage(item.id, message.id)}
                        aria-label="Delete message"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                 </div>
                <div className="text-xs text-right text-muted-foreground/80 mt-2">
                  <span>Posted by {message.author || 'Admin'}</span>
                  <span className="mx-1">|</span>
                  <span>{new Date(message.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}

            <Separator className="my-4"/>

            <div className="space-y-2 pt-2">
                <Label htmlFor={`update-${item.id}`} className="font-semibold">Add an Update</Label>
                <Textarea
                    id={`update-${item.id}`}
                    placeholder="Write a new update..."
                    value={newUpdate}
                    onChange={(e) => setNewUpdate(e.target.value)}
                    rows={3}
                />
                <div className="flex justify-end">
                    <Button
                        size="sm"
                        onClick={handleAddUpdate}
                    >
                        <Plus className="mr-2 h-4 w-4"/>
                        Post Update
                    </Button>
                </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
  )
}

const NoticeAccordion = ({ title, items, category, setItems}: { title: string, items: NoticeItem[], category: NoticeCategories, setItems: React.Dispatch<React.SetStateAction<NoticeItem[]>>}) => {

  const handleAddUpdate = (id: string, newMessage: NoticeMessage) => {
    setItems(currentItems => currentItems.map(item => {
        if (item.id === id) {
            return {
                ...item,
                messages: [...item.messages, newMessage]
            };
        }
        return item;
    }));
  }

  const handleDeleteMessage = (noticeId: string, messageId: string) => {
      setItems(currentItems => currentItems.map(item => {
          if (item.id === noticeId) {
              const updatedMessages = item.messages.filter(msg => msg.id !== messageId);
              return { ...item, messages: updatedMessages };
          }
          return item;
      }));
  }

  return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {items.map(item => (
                <NoticeItemDisplay
                  key={item.id}
                  item={item}
                  onAddUpdate={handleAddUpdate}
                  onDeleteMessage={handleDeleteMessage}
                />
            ))}
          </Accordion>
        </CardContent>
      </Card>
  )
}


export default function NoticeBoard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const authStatus = sessionStorage.getItem("authenticated");
    if (authStatus !== "true") {
      router.push("/login");
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  const [localNotices, setLocalNotices] = useState(noticeBoardData.notices);
  const [localCirculars, setLocalCirculars] = useState(noticeBoardData.circulars);
  const [localScholarships, setLocalScholarships] = useState(noticeBoardData.scholarships);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newNotice, setNewNotice] = useState({
    title: "",
    content: "",
    category: "notices" as NoticeCategories,
  });

  const handleCreateNotice = () => {
    if (!newNotice.title || !newNotice.content) {
      return;
    }

    const now = new Date();
    const newPost: NoticeItem = {
      id: `new-${Date.now()}`,
      title: newNotice.title,
      date: now.toISOString().split("T")[0],
      messages: [
        {
          id: `msg-${Date.now()}`,
          text: newNotice.content,
          timestamp: now.toISOString(),
          author: "Admin",
        },
      ],
    };

    switch (newNotice.category) {
      case "notices":
        setLocalNotices([newPost, ...localNotices]);
        break;
      case "circulars":
        setLocalCirculars([newPost, ...localCirculars]);
        break;
      case "scholarships":
        setLocalScholarships([newPost, ...localScholarships]);
        break;
    }

    setNewNotice({ title: "", content: "", category: "notices" });
    setIsDialogOpen(false); // Close the dialog
  };

  const handleLogout = () => {
    sessionStorage.removeItem("authenticated");
    router.push("/login");
  };

  if (!isAuthenticated) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <p>Redirecting to login...</p>
        </div>
    );
  }


  return (
    <div className="bg-transparent min-h-screen">
      <header className="bg-card border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold font-headline">Notice Board</h1>
            <div className="flex items-center gap-4">
               <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button>Create Notice</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Create a New Post</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="title" className="text-right">
                        Title
                      </Label>
                      <Input
                        id="title"
                        value={newNotice.title}
                        onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                        className="col-span-3"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="content" className="text-right">
                        Initial Message
                      </Label>
                      <Textarea
                        id="content"
                        value={newNotice.content}
                        onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                        className="col-span-3"
                        rows={6}
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="category" className="text-right">
                        Category
                      </Label>
                      <Select
                        value={newNotice.category}
                        onValueChange={(value) => setNewNotice({ ...newNotice, category: value as NoticeCategories })}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="notices">Notice</SelectItem>
                          <SelectItem value="circulars">Circular</SelectItem>
                          <SelectItem value="scholarships">Scholarship</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleCreateNotice}>Post</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button asChild variant="outline">
                <Link href="/chat">Back to Chat</Link>
              </Button>
               <Button variant="destructive" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid gap-8">
          <NoticeAccordion 
            title="Notices"
            items={localNotices}
            category="notices"
            setItems={setLocalNotices}
          />
          <NoticeAccordion 
            title="Circulars"
            items={localCirculars}
            category="circulars"
            setItems={setLocalCirculars}
          />
          <NoticeAccordion 
            title="Scholarships"
            items={localScholarships}
            category="scholarships"
            setItems={setLocalScholarships}
          />
        </div>
      </main>
    </div>
  );
}
