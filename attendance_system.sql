-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 23, 2025 at 04:57 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `attendance_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `attendance`
--

CREATE TABLE `attendance` (
  `id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `status` enum('present','absent','late') NOT NULL DEFAULT 'present',
  `scanned_by` int(11) NOT NULL,
  `scan_time` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `attendance`
--

INSERT INTO `attendance` (`id`, `session_id`, `student_id`, `status`, `scanned_by`, `scan_time`) VALUES
(2, 6, 4, 'present', 7, '2025-11-22 21:15:32');

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `id` int(11) NOT NULL,
  `department_id` int(11) NOT NULL,
  `course_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`id`, `department_id`, `course_name`) VALUES
(2, 2, 'Computer Science');

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`id`, `name`) VALUES
(2, 'IT');

-- --------------------------------------------------------

--
-- Table structure for table `equipment`
--

CREATE TABLE `equipment` (
  `id` int(11) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `type` varchar(50) DEFAULT NULL,
  `total_qty` int(11) DEFAULT NULL,
  `available_qty` int(11) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `department_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `equipment`
--

INSERT INTO `equipment` (`id`, `name`, `type`, `total_qty`, `available_qty`, `location`, `description`, `image_url`, `department_id`) VALUES
(2, 'Equ 1', 'A1', 11, 6, '45', 'test', NULL, 2);

-- --------------------------------------------------------

--
-- Table structure for table `equipment_reports`
--

CREATE TABLE `equipment_reports` (
  `id` int(11) NOT NULL,
  `equipment_id` int(11) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `report_type` enum('damage','loss') DEFAULT NULL,
  `description` text DEFAULT NULL,
  `report_date` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `equipment_requests`
--

CREATE TABLE `equipment_requests` (
  `id` int(11) NOT NULL,
  `equipment_id` int(11) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `request_date` datetime DEFAULT current_timestamp(),
  `status` enum('pending','approved','rejected','returned') DEFAULT 'pending',
  `department_id` int(11) NOT NULL,
  `qty` int(11) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `equipment_requests`
--

INSERT INTO `equipment_requests` (`id`, `equipment_id`, `user_id`, `request_date`, `status`, `department_id`, `qty`) VALUES
(3, 2, 4, '2025-11-23 18:45:43', 'approved', 0, 1),
(4, 2, 4, '2025-11-23 18:58:11', 'approved', 2, 2),
(5, 2, 4, '2025-11-23 19:01:32', 'rejected', 2, 4),
(6, 2, 4, '2025-11-14 00:00:00', 'approved', 2, 3),
(7, 2, 4, '2025-11-08 00:00:00', 'approved', 2, 1),
(8, 2, 4, '2025-11-23 00:00:00', 'approved', 2, 1),
(9, 2, 4, '2025-11-23 00:00:00', 'approved', 2, 1),
(10, 2, 4, '2025-11-23 00:00:00', 'approved', 2, 1);

-- --------------------------------------------------------

--
-- Table structure for table `labs`
--

CREATE TABLE `labs` (
  `id` int(11) NOT NULL,
  `name` varchar(50) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `capacity` int(11) DEFAULT NULL,
  `department_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `labs`
--

INSERT INTO `labs` (`id`, `name`, `location`, `capacity`, `department_id`) VALUES
(4, 'Test', '12', 5, 2);

-- --------------------------------------------------------

--
-- Table structure for table `lab_bookings`
--

CREATE TABLE `lab_bookings` (
  `id` int(11) NOT NULL,
  `lab_id` int(11) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `session_date` date DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `department_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `lab_bookings`
--

INSERT INTO `lab_bookings` (`id`, `lab_id`, `user_id`, `session_date`, `start_time`, `end_time`, `status`, `department_id`) VALUES
(2, 4, 4, '2025-11-01', '19:46:00', '19:46:00', 'rejected', 0),
(3, 4, 4, '2025-11-15', '20:47:00', '19:47:00', 'approved', 0),
(4, 4, 4, '2025-11-01', '20:57:00', '22:57:00', 'approved', 2),
(5, 4, 4, '2025-11-22', '22:17:00', '23:18:00', 'pending', 2);

-- --------------------------------------------------------

--
-- Table structure for table `lecturer_subjects`
--

CREATE TABLE `lecturer_subjects` (
  `id` int(11) NOT NULL,
  `lecturer_id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL,
  `role` enum('lecturer','demo') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `lecturer_subjects`
--

INSERT INTO `lecturer_subjects` (`id`, `lecturer_id`, `subject_id`, `role`) VALUES
(9, 6, 2, 'lecturer');

-- --------------------------------------------------------

--
-- Table structure for table `locations`
--

CREATE TABLE `locations` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `location_type` enum('lecture_hall','lab') NOT NULL,
  `capacity` int(11) NOT NULL,
  `availability` tinyint(1) DEFAULT 1,
  `department_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `locations`
--

INSERT INTO `locations` (`id`, `name`, `location_type`, `capacity`, `availability`, `department_id`) VALUES
(1, 'A', '', 12, 0, 2);

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL,
  `lecturer_id` int(11) NOT NULL,
  `assistant_id` int(11) DEFAULT NULL,
  `location_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `status` varchar(20) DEFAULT 'scheduled'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `subject_id`, `lecturer_id`, `assistant_id`, `location_id`, `date`, `start_time`, `end_time`, `status`) VALUES
(6, 2, 6, 7, 1, '2025-11-22', '21:00:00', '22:00:00', 'cancelled'),
(10, 2, 6, 7, 1, '2025-11-01', '00:36:00', '01:36:00', 'scheduled	'),
(11, 2, 6, 7, 1, '2025-11-29', '01:58:00', '02:58:00', 'scheduled');

-- --------------------------------------------------------

--
-- Table structure for table `student_subjects`
--

CREATE TABLE `student_subjects` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `student_subjects`
--

INSERT INTO `student_subjects` (`id`, `student_id`, `subject_id`) VALUES
(2, 4, 2),
(8, 4, 3),
(10, 4, 5);

-- --------------------------------------------------------

--
-- Table structure for table `subjects`
--

CREATE TABLE `subjects` (
  `id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `subject_name` varchar(100) NOT NULL,
  `subject_code` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subjects`
--

INSERT INTO `subjects` (`id`, `course_id`, `subject_name`, `subject_code`) VALUES
(2, 2, 'IT', 'english'),
(3, 2, 'a1', 'a1'),
(5, 2, 'd', 's');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `user_id` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('student','lecturer','demo','admin') NOT NULL,
  `department_id` int(11) DEFAULT NULL,
  `barcode` text DEFAULT NULL,
  `course_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `user_id`, `name`, `email`, `password`, `role`, `department_id`, `barcode`, `course_id`) VALUES
(1, 'ADMIN1', 'Admin', 'admin@example.com', '$2a$12$eXgmOhCR31/SvY/m.miVfONzM/b1DtKa.vD6muMzUaQJvjmzeJzAG', 'admin', NULL, NULL, NULL),
(4, 'S001', 'Hello', 'hello@gmail.com', '$2b$10$a.IToi.1dzWlP8EJ.Dg9Jeveozp/q2CNAlTakXUqq3XxKjNoWG4Du', 'student', 2, 'data:image/png;base64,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', 2),
(6, 'S004', 'arun', 'arun@gmail.com', '$2b$10$PMPEPWNE/CD0eM/Ap26Zo.oDHmdZ3J0wC98s2ss02G5Bg9qF.m5rS', 'lecturer', 2, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJQAAACUCAYAAAB1PADUAAAAAklEQVR4AewaftIAAATvSURBVO3BQW4kwREEwfDC/P/LLh7zVECjc6ilFGb4I1VLTqoWnVQtOqladFK16KRq0UnVopOqRSdVi06qFp1ULTqpWnRSteikatFJ1aKTqkWfvATkN6mZgLyhZgIyqbkBMqmZgExqJiCTmgnIb1LzxknVopOqRSdViz5ZpmYTkCfUTEAmNTdqJiCTmhsgT6h5Qs0mIJtOqhadVC06qVr0yZcBeULNE2omIJOaGyCb1ExAvgnIE2q+6aRq0UnVopOqRZ/8cUAmNROQTUAmNROQSc0E5EbNX3ZSteikatFJ1aJP/jg1T6iZgLwBZFLz/+ykatFJ1aKTqkWffJma/yY1E5BJzQTkRs0TQG7UvKHmX3JSteikatFJ1aJPlgH5TUAmNROQSc0EZFIzAbkBMqm5UTMBmdTcAPmXnVQtOqladFK16JOX1PxLgDyhZhOQGyCTmhs1f8lJ1aKTqkUnVYs+eQnIpGYCcqNmAvKEmieA3KiZ1ExA3lDzBJBJzQ2QSc0E5EbNGydVi06qFp1ULcIfeQHIpOYJIDdqboBMap4AcqPmBsikZgLyhpoJyI2aJ4BMat44qVp0UrXopGrRJy+pmYA8oeYGyI2aCciNmm8CMql5AsgEZFIzAXkCyKRm00nVopOqRSdViz5ZpmYCMqmZgExqJjVPqJmATEAmNROQGyCTmhsgT6j5TUAmNW+cVC06qVp0UrXok2VAnlAzAXlCzY2aGyA3QJ4AMqm5AfIEkEnNE2q+6aRq0UnVopOqRZ+8BGRSMwF5Qs0NkAnIjZoJyKTmBsgNkEnNDZBJzQ2QbwIyqXnjpGrRSdWik6pFn7ykZgIyqZmA3KiZgExqboDcqHlCzQ2Q36TmDSDfdFK16KRq0UnVok9+mZobIJOaGyBPAJnU3AC5UfNNaiYgT6iZ1ExANp1ULTqpWnRStQh/5IuAPKFmAjKpuQFyo+YGyKTmDSCTmhsgk5obIJOaCcik5ptOqhadVC06qVqEP7IIyKTmCSCTmjeA3KjZBGRScwNkUvNNQCY1m06qFp1ULTqpWvTJS0AmNU8AmdRMQCY1N0CeAPKGmknNJiCTmgnIpOZGzTedVC06qVp0UrUIf+SLgLyh5gbIjZoJyKTmCSBPqLkBcqNmAjKpuQFyo2bTSdWik6pFJ1WL8EcWAZnUTEAmNROQN9RsAvKGmgnIN6mZgDyh5o2TqkUnVYtOqhbhj/xhQJ5QcwNkUnMD5EbNDZBJzRNAJjUTkEnNN51ULTqpWnRSteiTl4D8JjVvALlR84aaGyBPAJnUPKFmAjKp2XRSteikatFJ1aJPlqnZBOQNNU8AuVEzqXlCzQTkRs0mNd90UrXopGrRSdWiT74MyBNqnlBzA+QJNTdAnlDzBJA3gExqJiA3at44qVp0UrXopGrRJ38ckEnNpGYCMqm5AfJNaiYgk5obIJOaCcikZgKy6aRq0UnVopOqRZ/8jwNyA2RSc6NmAjKpuQFyo+YJNf+Sk6pFJ1WLTqoWffJlar5JzY2aN9TcqPlvAjKpmdRMQCY1m06qFp1ULTqpWvTJMiC/CcikZgIyqXkCyKRmAjKpmYBMaiYgE5BJzQRkUjMBmdT8ppOqRSdVi06qFuGPVC05qVp0UrXopGrRSdWik6pFJ1WLTqoWnVQtOqladFK16KRq0UnVopOqRSdVi06qFv0Hs9BbIwSiRpwAAAAASUVORK5CYII=', 2),
(7, 's003', 'demo', 'demo@gmail.com', '$2b$10$e55thKkgc2kTT2oGvKOYZOU5LsAjEsDKLraTT1kB4e9lqy7wDy8p6', 'demo', 2, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJQAAACUCAYAAAB1PADUAAAAAklEQVR4AewaftIAAATLSURBVO3BQW4ky5IEQdNA3f/KOlz6bAJIpBc/X8NE8EeqlpxULTqpWnRSteikatFJ1aKTqkUnVYtOqhadVC06qVp0UrXopGrRSdWik6pFJ1WLPnkJyG9ScwNkUjMBeULNDZBJzQRkUjMBmdRMQH6TmjdOqhadVC06qVr0yTI1m4A8oeYJNU8AeULNJjWbgGw6qVp0UrXopGrRJ18G5Ak1TwCZ1ExAJjUTkEnNBORGzRNAJjVvAHlCzTedVC06qVp0UrXok38MkEnNBGRSMwF5A8ik5gbIpOa/7KRq0UnVopOqRZ/8Y9RsUnMD5AbIjZp/yUnVopOqRSdViz75MjV/iZobNROQJ9Q8AWRS84Sav+SkatFJ1aKTqkWfLAPylwCZ1ExAJjU3aiYgN0AmNW8A+ctOqhadVC06qVr0yUtq/hIgk5oJyBNqJiBPqJmAPKHmv+SkatFJ1aKTqkX4Iy8AmdRMQDapuQFyo2YCcqPmCSCTmgnIpOYGyCY133RSteikatFJ1SL8kUVA3lDzBJBJzQTkDTU3QCY1E5A31ExAbtQ8AWRS88ZJ1aKTqkUnVYs+WaZmAvIGkP8lIJvUTEAmNROQGzU3QCY1k5pNJ1WLTqoWnVQtwh95AciNmhsgN2omIG+omYBMap4AMql5AsgTam6ATGp+00nVopOqRSdVi/BHvgjIjZoJyI2aCcikZgIyqbkB8oSaCcikZgIyqXkCyKTmLzmpWnRSteikahH+yAtAbtTcAJnUPAFkk5ongPwmNROQSc0E5Ak1b5xULTqpWnRSteiTZWomIDdqJiA3am7UTEBu1ExAJjUTkEnNDZBJzQTkRs0EZFIzAZnU/KaTqkUnVYtOqhZ98mVqJiA3ap5QMwGZ1DyhZgLyhpon1NyomYC8AWRS88ZJ1aKTqkUnVYvwRxYB+SY1E5BJzQTkm9RMQCY1m4BMap4AMqnZdFK16KRq0UnVok9eAnKj5i9TMwGZ1ExAJiA3QDapmYDcqJnUTEAmNW+cVC06qVp0UrXok2VqngAyqZmATGpugExqJiBPAHlCzSYgT6h5Qs2mk6pFJ1WLTqoWffJlQJ4AMqm5UTMBmYA8oWYCMqmZgNwAmdRMQCY1k5r/kpOqRSdVi06qFn3yZWreAPKEmjeAPKFmAvIGkDeA3Kj5ppOqRSdVi06qFn3ykppvUnMDZAJyo+YJNTdAbtQ8oeYJIJOaCchvOqladFK16KRq0ScvAflNaiY1N0AmIJOaSc0E5A0gbwCZ1PxlJ1WLTqoWnVQt+mSZmk1AboBMam7UTEAmNW+omYC8oeYJIJOaCciNmjdOqhadVC06qVr0yZcBeULNG0AmNROQSc2NmieATGpugExANgH5TSdVi06qFp1ULfqk/h8gk5obIJOaCcik5kbNDZBJzRNAvumkatFJ1aKTqkWf/GPU3Ki5UXMD5Ak1TwC5UTMBeUPNppOqRSdVi06qFn3yZWq+Sc0NkEnNBORGzRtAnlDzhpobIN90UrXopGrRSdWiT5YB+U1AJjU3QCY1E5AJyI2aCcik5jcBuVHzTSdVi06qFp1ULcIfqVpyUrXopGrRSdWik6pFJ1WLTqoWnVQtOqladFK16KRq0UnVopOqRSdVi06qFp1ULfo/7/g9I4e9QZoAAAAASUVORK5CYII=', 2);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `attendance`
--
ALTER TABLE `attendance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `session_id` (`session_id`,`student_id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `scanned_by` (`scanned_by`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `department_id` (`department_id`);

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `equipment`
--
ALTER TABLE `equipment`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `equipment_reports`
--
ALTER TABLE `equipment_reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `equipment_id` (`equipment_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `equipment_requests`
--
ALTER TABLE `equipment_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `equipment_id` (`equipment_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `labs`
--
ALTER TABLE `labs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `lab_bookings`
--
ALTER TABLE `lab_bookings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `lab_id` (`lab_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `lecturer_subjects`
--
ALTER TABLE `lecturer_subjects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `lecturer_id` (`lecturer_id`),
  ADD KEY `subject_id` (`subject_id`);

--
-- Indexes for table `locations`
--
ALTER TABLE `locations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `department_id` (`department_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `subject_id` (`subject_id`),
  ADD KEY `lecturer_id` (`lecturer_id`),
  ADD KEY `assistant_id` (`assistant_id`),
  ADD KEY `location_id` (`location_id`);

--
-- Indexes for table `student_subjects`
--
ALTER TABLE `student_subjects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_id` (`student_id`,`subject_id`),
  ADD KEY `subject_id` (`subject_id`);

--
-- Indexes for table `subjects`
--
ALTER TABLE `subjects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `subject_code` (`subject_code`),
  ADD KEY `course_id` (`course_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `department_id` (`department_id`),
  ADD KEY `course_id` (`course_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `attendance`
--
ALTER TABLE `attendance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `equipment`
--
ALTER TABLE `equipment`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `equipment_reports`
--
ALTER TABLE `equipment_reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `equipment_requests`
--
ALTER TABLE `equipment_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `labs`
--
ALTER TABLE `labs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `lab_bookings`
--
ALTER TABLE `lab_bookings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `lecturer_subjects`
--
ALTER TABLE `lecturer_subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `locations`
--
ALTER TABLE `locations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `sessions`
--
ALTER TABLE `sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `student_subjects`
--
ALTER TABLE `student_subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `subjects`
--
ALTER TABLE `subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `attendance`
--
ALTER TABLE `attendance`
  ADD CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `sessions` (`id`),
  ADD CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `attendance_ibfk_3` FOREIGN KEY (`scanned_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `courses`
--
ALTER TABLE `courses`
  ADD CONSTRAINT `courses_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`);

--
-- Constraints for table `equipment_reports`
--
ALTER TABLE `equipment_reports`
  ADD CONSTRAINT `equipment_reports_ibfk_1` FOREIGN KEY (`equipment_id`) REFERENCES `equipment` (`id`),
  ADD CONSTRAINT `equipment_reports_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `equipment_requests`
--
ALTER TABLE `equipment_requests`
  ADD CONSTRAINT `equipment_requests_ibfk_1` FOREIGN KEY (`equipment_id`) REFERENCES `equipment` (`id`),
  ADD CONSTRAINT `equipment_requests_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `lab_bookings`
--
ALTER TABLE `lab_bookings`
  ADD CONSTRAINT `lab_bookings_ibfk_1` FOREIGN KEY (`lab_id`) REFERENCES `labs` (`id`),
  ADD CONSTRAINT `lab_bookings_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `lecturer_subjects`
--
ALTER TABLE `lecturer_subjects`
  ADD CONSTRAINT `lecturer_subjects_ibfk_1` FOREIGN KEY (`lecturer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `lecturer_subjects_ibfk_2` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `locations`
--
ALTER TABLE `locations`
  ADD CONSTRAINT `locations_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`);

--
-- Constraints for table `sessions`
--
ALTER TABLE `sessions`
  ADD CONSTRAINT `sessions_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`),
  ADD CONSTRAINT `sessions_ibfk_2` FOREIGN KEY (`lecturer_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `sessions_ibfk_3` FOREIGN KEY (`assistant_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `sessions_ibfk_4` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`);

--
-- Constraints for table `student_subjects`
--
ALTER TABLE `student_subjects`
  ADD CONSTRAINT `student_subjects_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `student_subjects_ibfk_2` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`);

--
-- Constraints for table `subjects`
--
ALTER TABLE `subjects`
  ADD CONSTRAINT `subjects_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`);

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
