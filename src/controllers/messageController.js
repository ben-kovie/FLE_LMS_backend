import Message from "../models/messageModel.js";
import User from "../models/userModel.js";
import Course from "../models/courseModel.js";
import Enrollment from "../models/enrollmentModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// SEND MESSAGE
export const sendMessage = asyncWrapper(
  async (req, res) => {
    const { recipientId, content } = req.body;

    if (!recipientId || !content) {
      throw new ApiError(400, "recipientId and content are required");
    }

    const recipient = await User.findById(recipientId);

    if (!recipient) {
      throw new ApiError(404, "Recipient not found");
    }

    const message = await Message.create({
      sender: req.user._id,
      recipient: recipientId,
      content,
    });

    res.status(201).json({
      success: true,
      message: "Message sent",
      data: message,
    });
  }
);


// GET UNREAD MESSAGE COUNT
// Total unread messages across all conversations - powers the badge on
// the Messages nav item, so it stays a cheap count query rather than
// pulling every conversation just to sum unreadCount.
export const getUnreadCount = asyncWrapper(
  async (req, res) => {
    const count = await Message.countDocuments({
      recipient: req.user._id,
      read: false,
    });

    res.status(200).json({
      success: true,
      count,
    });
  }
);


// GET MY CONVERSATIONS
// One entry per person the current user has exchanged messages with,
// with the most recent message and an unread count.
export const getMyConversations = asyncWrapper(
  async (req, res) => {
    const userId = req.user._id;

    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }],
    })
      .sort({ createdAt: -1 })
      .populate("sender", "firstName lastName role")
      .populate("recipient", "firstName lastName role");

    const conversations = new Map();

    messages.forEach((msg) => {
      const isSender = msg.sender._id.toString() === userId.toString();
      const otherUser = isSender ? msg.recipient : msg.sender;
      const key = otherUser._id.toString();

      if (!conversations.has(key)) {
        conversations.set(key, {
          user: {
            _id: otherUser._id,
            firstName: otherUser.firstName,
            lastName: otherUser.lastName,
            role: otherUser.role,
          },
          lastMessage: msg.content,
          lastMessageAt: msg.createdAt,
          unreadCount: 0,
        });
      }

      if (!isSender && !msg.read) {
        conversations.get(key).unreadCount += 1;
      }
    });

    res.status(200).json({
      success: true,
      conversations: Array.from(conversations.values()),
    });
  }
);


// GET THREAD WITH A SPECIFIC USER
export const getThreadWithUser = asyncWrapper(
  async (req, res) => {
    const userId = req.user._id;
    const { userId: otherUserId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: userId, recipient: otherUserId },
        { sender: otherUserId, recipient: userId },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  }
);


// MARK THREAD AS READ
export const markThreadAsRead = asyncWrapper(
  async (req, res) => {
    const userId = req.user._id;
    const { userId: otherUserId } = req.params;

    await Message.updateMany(
      {
        sender: otherUserId,
        recipient: userId,
        read: false,
      },
      { read: true }
    );

    res.status(200).json({
      success: true,
      message: "Thread marked as read",
    });
  }
);


// GET MESSAGEABLE CONTACTS
// Who shows up in the "New Message" picker depends on role:
// - admin: everyone (students + instructors)
// - instructor: every admin + every student enrolled in one of their courses
// - student: every admin + every instructor of a course they're enrolled in
export const getContacts = asyncWrapper(
  async (req, res) => {
    const { _id: userId, role } = req.user;

    let contacts = [];

    if (role === "admin") {
      contacts = await User.find({ _id: { $ne: userId } })
        .select("firstName lastName role")
        .sort({ firstName: 1 });
    } else if (role === "instructor") {
      const courses = await Course.find({ instructor: userId }).select("_id");
      const courseIds = courses.map((c) => c._id);

      const enrollments = await Enrollment.find({ course: { $in: courseIds } }).populate(
        "student",
        "firstName lastName role"
      );

      const studentMap = new Map();
      enrollments.forEach((e) => {
        if (e.student) studentMap.set(e.student._id.toString(), e.student);
      });

      const admins = await User.find({ role: "admin" }).select("firstName lastName role");

      contacts = [...admins, ...Array.from(studentMap.values())];
    } else {
      const enrollments = await Enrollment.find({ student: userId }).populate({
        path: "course",
        select: "instructor",
        populate: { path: "instructor", select: "firstName lastName role" },
      });

      const instructorMap = new Map();
      enrollments.forEach((e) => {
        const instructor = e.course?.instructor;
        if (instructor) instructorMap.set(instructor._id.toString(), instructor);
      });

      const admins = await User.find({ role: "admin" }).select("firstName lastName role");

      contacts = [...admins, ...Array.from(instructorMap.values())];
    }

    res.status(200).json({
      success: true,
      contacts,
    });
  }
);
