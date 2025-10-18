package tn.esprit.spring.controllers;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import tn.esprit.spring.entities.Application;
import tn.esprit.spring.entities.ApplicationStatus;
import tn.esprit.spring.entities.Internship;
import tn.esprit.spring.repositories.IInternshipRepository;
import tn.esprit.spring.services.IApplicationService;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class ApplicationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IApplicationService applicationService;

    @MockBean
    private IInternshipRepository internshipRepository;

    private static final String UPLOAD_DIR = "C:/Users/DHIA/Desktop/spring/examen-assurance/uploads/";

    @BeforeAll
    public static void createUploadDirAndFile() throws IOException {
        File dir = new File(UPLOAD_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
        }
        // create a sample PDF file
        File pdf = new File(UPLOAD_DIR + "sample.pdf");
        try (FileOutputStream fos = new FileOutputStream(pdf)) {
            fos.write("%PDF-1.4\n%Dummy PDF".getBytes());
        }
    }

    @AfterAll
    public static void cleanupUploadFile() {
        File pdf = new File(UPLOAD_DIR + "sample.pdf");
        if (pdf.exists()) {
            pdf.delete();
        }
    }

    @Test
    public void testListApplications() throws Exception {
        Internship internship = new Internship();
        internship.setId(1L);
        internship.setTitle("Internship A");

        Application app = new Application();
        app.setId(1L);
        app.setStudentId(123L);
        app.setEmail("student@example.com");
        app.setInternship(internship);
        app.setStatus(ApplicationStatus.PENDING);
        app.setCv("sample.pdf");

        when(applicationService.listAllApplications()).thenReturn(Collections.singletonList(app));

        mockMvc.perform(get("/application/listApplications").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].email").value("student@example.com"))
                .andExpect(jsonPath("$[0].status").value("PENDING"));
    }

    @Test
    public void testUpdateStatus() throws Exception {
        Internship internship = new Internship();
        internship.setId(1L);
        internship.setTitle("Internship A");

        Application appUpdated = new Application();
        appUpdated.setId(1L);
        appUpdated.setStudentId(123L);
        appUpdated.setEmail("student@example.com");
        appUpdated.setInternship(internship);
        appUpdated.setStatus(ApplicationStatus.ACCEPTED);
        appUpdated.setCv("sample.pdf");

        when(applicationService.updateApplicationStatus(eq(1L), eq(ApplicationStatus.ACCEPTED))).thenReturn(appUpdated);

        mockMvc.perform(put("/application/updateStatus/1").param("status", "ACCEPTED").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.status").value("ACCEPTED"));
    }

    @Test
    public void testDownloadCv() throws Exception {
        // expect the file we created in @BeforeAll to be served
        mockMvc.perform(get("/application/cv/sample.pdf"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", "attachment; filename=\"sample.pdf\""));
    }
}

