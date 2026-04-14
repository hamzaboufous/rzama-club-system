<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Mail\UserReplyMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class MessageController extends Controller
{
    /**
     * Store a new contact message
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000'
        ]);

        $message = Message::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Votre message a été envoyé avec succès!',
            'data' => $message
        ], 201);
    }

    /**
     * Get all messages with optional filters
     */
    public function index(Request $request)
    {
        $query = Message::orderBy('created_at', 'desc');

        // Status filter
        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }

        // Search filter
        if ($request->has('search') && $request->search !== '') {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('subject', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%");
            });
        }

        $messages = $query->paginate(50);

        return response()->json([
            'success' => true,
            'data' => $messages->items(),
            'pagination' => [
                'total' => $messages->total(),
                'per_page' => $messages->perPage(),
                'current_page' => $messages->currentPage(),
                'last_page' => $messages->lastPage(),
            ]
        ]);
    }

    /**
     * Get a single message and mark as read
     */
    public function show($id)
    {
        $message = Message::findOrFail($id);

        // Auto mark as read if unread
        if ($message->status === 'unread') {
            $message->update(['status' => 'read']);
        }

        return response()->json([
            'success' => true,
            'data' => $message
        ]);
    }

    /**
     * Reply to a message
     */
    public function reply(Request $request, $id)
    {
        $validated = $request->validate([
            'reply' => 'required|string|max:5000'
        ]);

        $message = Message::findOrFail($id);

        // Update message with reply
        $message->update([
            'admin_reply' => $validated['reply'],
            'status' => 'replied',
            'replied_at' => now()
        ]);

        // Send email to user
        try {
            Mail::to($message->email)->send(new UserReplyMail($message));
        } catch (\Exception $e) {
            // Log error but don't fail the response
            \Log::error('Failed to send reply email: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'Reply sent successfully',
            'data' => $message
        ]);
    }

    /**
     * Delete a message
     */
    public function destroy($id)
    {
        $message = Message::findOrFail($id);
        $message->delete();

        return response()->json([
            'success' => true,
            'message' => 'Message deleted successfully'
        ]);
    }
}
