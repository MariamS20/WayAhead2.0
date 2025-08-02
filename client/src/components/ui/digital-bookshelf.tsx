
import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Upload, Download, Eye, Trash2, Search, Filter } from "lucide-react";

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  fileName: string;
  fileUrl: string;
  fileSize: string;
  uploadedAt: string;
  color: string; // For book spine color
}

interface DigitalBookshelfProps {
  books: Book[];
  onBooksChange: (books: Book[]) => void;
}

const bookSpineColors = [
  "bg-red-600", "bg-blue-600", "bg-green-600", "bg-purple-600", 
  "bg-yellow-600", "bg-pink-600", "bg-indigo-600", "bg-orange-600",
  "bg-teal-600", "bg-gray-600", "bg-rose-600", "bg-emerald-600"
];

const categories = [
  "Fiction", "Non-Fiction", "Science", "Technology", "History", 
  "Biography", "Self-Help", "Academic", "Reference", "Other"
];

export function DigitalBookshelf({ books, onBooksChange }: DigitalBookshelfProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"title" | "author" | "recent">("recent");
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    category: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || file.type !== "application/pdf") {
      alert("Please select a PDF file");
      return;
    }

    if (!formData.title || !formData.author || !formData.category) {
      alert("Please fill in all book details");
      return;
    }

    // Create a file URL for preview/download
    const fileUrl = URL.createObjectURL(file);
    const fileSizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    
    const newBook: Book = {
      id: Date.now().toString(),
      title: formData.title,
      author: formData.author,
      category: formData.category,
      fileName: file.name,
      fileUrl: fileUrl,
      fileSize: `${fileSizeInMB} MB`,
      uploadedAt: new Date().toISOString(),
      color: bookSpineColors[Math.floor(Math.random() * bookSpineColors.length)],
    };

    const updatedBooks = [...books, newBook];
    onBooksChange(updatedBooks);
    
    // Reset form
    setFormData({ title: "", author: "", category: "" });
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const deleteBook = (id: string) => {
    const bookToDelete = books.find(book => book.id === id);
    if (bookToDelete?.fileUrl) {
      URL.revokeObjectURL(bookToDelete.fileUrl);
    }
    const updatedBooks = books.filter(book => book.id !== id);
    onBooksChange(updatedBooks);
  };

  const openBook = (book: Book) => {
    window.open(book.fileUrl, '_blank');
  };

  const downloadBook = (book: Book) => {
    const link = document.createElement('a');
    link.href = book.fileUrl;
    link.download = book.fileName;
    link.click();
  };

  const filteredAndSortedBooks = books
    .filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           book.author.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "all" || book.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "title":
          return a.title.localeCompare(b.title);
        case "author":
          return a.author.localeCompare(b.author);
        case "recent":
        default:
          return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      }
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          Digital Bookshelf
        </h3>
        <Dialog open={isUploading} onOpenChange={setIsUploading}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/80">
              <Upload className="h-4 w-4 mr-2" />
              Add Book
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-effect border-0">
            <DialogHeader>
              <DialogTitle className="text-white">Add New Book</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Book title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
              <Input
                placeholder="Author name"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="space-y-2">
                <label className="text-sm text-white">Upload PDF File</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="w-full p-2 bg-white/10 border border-white/20 rounded-md text-white file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:bg-primary file:text-white file:cursor-pointer"
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter Controls */}
      <Card className="glass-effect border-0">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search books..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48 bg-white/10 border-white/20 text-white">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(value: "title" | "author" | "recent") => setSortBy(value)}>
              <SelectTrigger className="w-full sm:w-48 bg-white/10 border-white/20 text-white">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recently Added</SelectItem>
                <SelectItem value="title">Title A-Z</SelectItem>
                <SelectItem value="author">Author A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bookshelf Display */}
      <Card className="glass-effect border-0">
        <CardHeader>
          <CardTitle className="text-white text-lg">
            Your Library ({filteredAndSortedBooks.length} books)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAndSortedBooks.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Your bookshelf is empty</p>
              <p className="text-gray-500 text-sm">Add your first book to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {filteredAndSortedBooks.map((book) => (
                <div key={book.id} className="group relative">
                  {/* Book Spine */}
                  <div className={`${book.color} h-48 w-full rounded-r-lg shadow-lg transform transition-transform group-hover:scale-105 relative overflow-hidden cursor-pointer`}>
                    {/* Book spine design */}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent"></div>
                    <div className="absolute left-1 top-4 bottom-4 w-1 bg-white/30 rounded"></div>
                    
                    {/* Book title and author */}
                    <div className="p-2 h-full flex flex-col justify-between">
                      <div className="text-white text-xs font-bold leading-tight writing-mode-vertical transform rotate-180 overflow-hidden">
                        {book.title.length > 30 ? book.title.substring(0, 30) + "..." : book.title}
                      </div>
                      <div className="text-white/80 text-xs writing-mode-vertical transform rotate-180">
                        {book.author.length > 20 ? book.author.substring(0, 20) + "..." : book.author}
                      </div>
                    </div>

                    {/* Action buttons overlay */}
                    <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="flex flex-col gap-2">
                        <Button
                          size="sm"
                          onClick={() => openBook(book)}
                          className="bg-primary/80 hover:bg-primary text-white px-2 py-1 text-xs"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => downloadBook(book)}
                          className="bg-blue-600/80 hover:bg-blue-600 text-white px-2 py-1 text-xs"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => deleteBook(book.id)}
                          className="bg-red-600/80 hover:bg-red-600 text-white px-2 py-1 text-xs"
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Book info below */}
                  <div className="mt-2 text-center">
                    <p className="text-white text-xs font-medium truncate">{book.title}</p>
                    <p className="text-gray-400 text-xs truncate">{book.author}</p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {book.category}
                      </Badge>
                      <span className="text-gray-500 text-xs">{book.fileSize}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
