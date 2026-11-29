# Project: Application Load Balancing with AWS

## Project Overview

This project demonstrates how to configure an AWS Application Load Balancer (ALB) to distribute incoming HTTP traffic across two web applications hosted on a single EC2 instance.

The two applications are served through separate Nginx server blocks on different ports.

## Architecture

- **AWS EC2:** Amazon Linux 2023
- **Web server:** Nginx
- **Load balancer:** Application Load Balancer (ALB)
- **Listener:** HTTP, port 80
- **Target group:** `websites-tg`
- **Application 1:** Cloud-projects, port 8080
- **Application 2:** Animation-site, port 8081

### Traffic flow

Browser → Application Load Balancer → Target Group → EC2 → Nginx → Web application

## Implementation

### 1. EC2 configuration

Launched an EC2 instance running Amazon Linux 2023 and installed Nginx.

### 2. Hosting two applications

Cloned two GitHub repositories onto the EC2 instance:

- Cloud-projects
- Animation-site

Configured Nginx to serve each application from a separate directory and port.

### 3. Nginx configuration

Created two server blocks:

- Port 8080 serves Cloud-projects.
- Port 8081 serves Animation-site.

Added custom response headers to identify which backend served each request.

### 4. Security groups

Configured the EC2 security group to allow traffic on ports 8080 and 8081 from the ALB security group.

Configured the ALB security group to allow inbound HTTP traffic on port 80.

### 5. Target group

Created a target group named `websites-tg` and registered the same EC2 instance twice, using different port overrides:

- EC2 instance:8080
- EC2 instance:8081

Configured HTTP health checks on `/`.

### 6. Application Load Balancer

Created an internet-facing Application Load Balancer named `websites-alb`.

Configured its HTTP listener on port 80 to forward requests to `websites-tg`.

## Testing and Results

Both target registrations reached a Healthy state.

The ALB's public DNS endpoint was created, but browser access timed out during testing. This connectivity issue remains unresolved and is documented as a limitation of the current implementation.

## Key Learning Outcomes

- Deploying multiple web applications on one EC2 instance.
- Configuring Nginx virtual server blocks.
- Understanding ALB listeners and target groups.
- Registering one EC2 instance on multiple ports.
- Configuring security groups for load-balanced applications.
- Understanding target health checks and Availability Zone requirements.

## Architecture Limitation

Both applications run on the same EC2 instance. This demonstrates traffic distribution across multiple target registrations, but it does not provide true infrastructure redundancy or high availability.

## Future Improvements

- Resolve public ALB connectivity.
- Test traffic distribution through the ALB DNS endpoint.
- Test unhealthy target behaviour.
- Explore deploying applications across separate EC2 instances in different Availability Zones.

links -

<video controls src="Creating two ports.mp4" title="Creating two ports on one instance"></video>
<video controls src="Load balancing two sites to two ports on one instance.mp4" title="Load balancing two websites on two ports in one instance "></video>
<video controls src="The results.mp4" title="The result"></video>
